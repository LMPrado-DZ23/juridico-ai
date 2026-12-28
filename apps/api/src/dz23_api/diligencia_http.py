"""Cliente GET restrito às origens públicas de diligência. Uso exclusivo do backend."""

from __future__ import annotations

import hashlib
import http.client
import ipaddress
import json
import math
import re
import socket
import ssl
from collections import OrderedDict, deque
from collections.abc import Mapping
from dataclasses import dataclass
from enum import StrEnum
from threading import Lock
from time import monotonic, sleep
from typing import Any
from urllib.parse import urlencode
from xml.etree import ElementTree
from xml.parsers import expat


class DiligenciaOrigem(StrEnum):
    QUERIDO_DIARIO = "querido_diario"
    CGU = "cgu"
    CAMARA = "camara"
    SENADO = "senado"
    BRASILAPI = "brasilapi"
    VIACEP = "viacep"
    IBGE = "ibge"
    DADOS_GOV = "dados_gov"
    LEXML = "lexml"
    GOOGLE_BOOKS = "google_books"
    OPEN_LIBRARY = "open_library"
    OPENALEX = "openalex"
    CROSSREF = "crossref"


# Hosts exatos, sem curingas. HTTPS e porta 443 são obrigatórios.
_HOSTS = {
    DiligenciaOrigem.QUERIDO_DIARIO: "api.queridodiario.ok.org.br",
    DiligenciaOrigem.CGU: "api.portaldatransparencia.gov.br",
    DiligenciaOrigem.CAMARA: "dadosabertos.camara.leg.br",
    DiligenciaOrigem.SENADO: "legis.senado.leg.br",
    DiligenciaOrigem.BRASILAPI: "brasilapi.com.br",
    DiligenciaOrigem.VIACEP: "viacep.com.br",
    DiligenciaOrigem.IBGE: "servicodados.ibge.gov.br",
    DiligenciaOrigem.DADOS_GOV: "dados.gov.br",
    DiligenciaOrigem.LEXML: "www.lexml.gov.br",
    DiligenciaOrigem.GOOGLE_BOOKS: "www.googleapis.com",
    DiligenciaOrigem.OPEN_LIBRARY: "openlibrary.org",
    DiligenciaOrigem.OPENALEX: "api.openalex.org",
    DiligenciaOrigem.CROSSREF: "api.crossref.org",
}


class DiligenciaErro(Exception):
    """Erro público sanitizado, sem URL, resposta ou credenciais."""


class DiligenciaEntradaInvalida(DiligenciaErro):
    pass


class DiligenciaIndisponivel(DiligenciaErro):
    pass


class DiligenciaPrazoExcedido(DiligenciaIndisponivel):
    """O prazo monotônico da operação terminou."""


class DiligenciaOrcamentoEsgotado(DiligenciaIndisponivel):
    """A operação consumiu todas as tentativas HTTP permitidas."""


class OrcamentoTentativas:
    """Contador compartilhável por operação, inclusive entre threads."""

    def __init__(self, max_tentativas: int):
        if type(max_tentativas) is not int or max_tentativas < 1:
            raise ValueError("Orçamento de tentativas inválido.")
        self._restantes = max_tentativas
        self._lock = Lock()

    def consumir(self) -> None:
        with self._lock:
            if self._restantes == 0:
                raise DiligenciaOrcamentoEsgotado("Orçamento HTTP esgotado.")
            self._restantes -= 1


def _restante(prazo_final: float | None) -> float | None:
    if prazo_final is None:
        return None
    restante = prazo_final - monotonic()
    if restante <= 0:
        raise DiligenciaPrazoExcedido("Prazo da consulta excedido.")
    return restante


class DiligenciaRespostaInvalida(DiligenciaErro):
    pass


def _xml_seguro(body: bytes) -> ElementTree.Element:
    # Expat reconhece a codificação antes de verificar declarações, inclusive em UTF-16.
    def recusar(*args: object) -> None:
        raise DiligenciaRespostaInvalida("DTD e entidades não são permitidos.")

    parser = expat.ParserCreate()
    parser.StartDoctypeDeclHandler = recusar
    parser.EntityDeclHandler = recusar
    parser.ExternalEntityRefHandler = recusar
    try:
        parser.Parse(body, True)
        return ElementTree.fromstring(body)
    except (expat.ExpatError, ElementTree.ParseError, ValueError, LookupError):
        raise DiligenciaRespostaInvalida("A fonte não retornou XML válido.") from None


class DiligenciaRedirecionamento(DiligenciaErro):
    pass


class DiligenciaLimite(DiligenciaErro):
    def __init__(self, aguarde: float):
        super().__init__("Limite de consultas da fonte atingido.")
        self.aguarde = aguarde


class DiligenciaHTTPStatus(DiligenciaErro):
    def __init__(self, status: int):
        super().__init__("A fonte recusou ou não concluiu a consulta.")
        self.status = status


@dataclass(frozen=True)
class PoliticaDiligencia:
    timeout: float = 8
    tentativas: int = 3
    backoff: float = 0.5
    espera_maxima: float = 2
    ttl: float = 60
    consultas_por_minuto: int = 30
    max_bytes: int = 2 * 1024 * 1024

    def __post_init__(self) -> None:
        if not (
            0 < self.timeout <= 60
            and 1 <= self.tentativas <= 4
            and 0 <= self.backoff <= 5
            and 0 <= self.espera_maxima <= 10
            and 0 <= self.ttl <= 3600
            and 1 <= self.consultas_por_minuto <= 60
            and 1 <= self.max_bytes <= 10 * 1024 * 1024
        ):
            raise ValueError("Política de consulta inválida.")


class _HTTPSPublico(http.client.HTTPSConnection):
    prazo_final: float | None = None

    def connect(self) -> None:
        # Valida todos os endereços e conecta ao IP validado, preservando SNI e TLS.
        addresses = socket.getaddrinfo(self.host, 443, type=socket.SOCK_STREAM)
        _restante(self.prazo_final)
        ips = [ipaddress.ip_address(address[4][0]) for address in addresses]
        if not ips or any(not ip.is_global or ip.is_multicast or ip.is_reserved for ip in ips):
            raise OSError("Destino de rede recusado.")
        last_error = None
        for family, socktype, proto, _, sockaddr in addresses:
            sock = socket.socket(family, socktype, proto)
            try:
                restante = _restante(self.prazo_final)
                sock.settimeout(
                    min(self.timeout, restante) if restante is not None else self.timeout
                )
                sock.connect(sockaddr)
                restante = _restante(self.prazo_final)
                if restante is not None:
                    sock.settimeout(min(self.timeout, restante))
                self.sock = self._context.wrap_socket(sock, server_hostname=self.host)
                return
            except DiligenciaPrazoExcedido:
                sock.close()
                raise
            except OSError as exc:
                last_error = exc
                sock.close()
        raise OSError("Falha de conexão.") from last_error


class ClienteDiligenciaHTTP:
    """Instância compartilhável por processo. Políticas substituíveis por origem.

    O cache é limitado por quantidade e bytes e exclui requisições autenticadas.
    O chamador deve fornecer caminhos e parâmetros de adaptadores confiáveis.
    prazo_final é um instante absoluto de time.monotonic(), compartilhável entre chamadas.
    orcamento limita tentativas HTTP da operação, inclusive retries. DNS do sistema pode
    bloquear além do prazo. O prazo é reavaliado após a resolução e entre leituras.
    Leituras internas de cabeçalhos/TLS também dependem dos timeouts de socket.
    """

    def __init__(
        self,
        politicas: Mapping[DiligenciaOrigem, PoliticaDiligencia] | None = None,
        *,
        max_cache: int = 128,
        max_cache_bytes: int = 16 * 1024 * 1024,
    ):
        if max_cache < 0 or max_cache_bytes < 0:
            raise ValueError("Limite de cache inválido.")
        self._politicas = dict(politicas or {})
        if any(not isinstance(k, DiligenciaOrigem) for k in self._politicas):
            raise ValueError("Origem inválida.")
        self._cache: OrderedDict[bytes, tuple[float, bytes]] = OrderedDict()
        self._max_cache = max_cache
        self._max_cache_bytes = max_cache_bytes
        self._cache_bytes = 0
        self._requests: dict[DiligenciaOrigem, deque[float]] = {}
        self._lock = Lock()

    def _reservar(self, origem: DiligenciaOrigem, politica: PoliticaDiligencia) -> None:
        with self._lock:
            now = monotonic()
            requests = self._requests.setdefault(origem, deque())
            while requests and requests[0] <= now - 60:
                requests.popleft()
            if len(requests) >= politica.consultas_por_minuto:
                raise DiligenciaLimite(max(0, requests[0] + 60 - now))
            requests.append(now)

    def _get(
        self,
        host: str,
        target: str,
        headers: Mapping[str, str],
        politica: PoliticaDiligencia,
        *,
        prazo_final: float | None = None,
    ) -> tuple[int, bytes, str | None]:
        restante = _restante(prazo_final)
        connection = _HTTPSPublico(
            host,
            timeout=min(politica.timeout, restante) if restante is not None else politica.timeout,
            context=ssl.create_default_context(),
        )
        connection.prazo_final = prazo_final
        try:
            connection.request("GET", target, headers=dict(headers))
            sock = connection.sock
            restante = _restante(prazo_final)
            if sock is not None and restante is not None:
                sock.settimeout(min(politica.timeout, restante))
            response = connection.getresponse()
            status = response.status
            retry_after = response.getheader("Retry-After")
            if status < 200 or status >= 300:
                return status, b"", retry_after
            if prazo_final is None:
                body = response.read(politica.max_bytes + 1)
            else:
                chunks = bytearray()
                while len(chunks) <= politica.max_bytes:
                    restante = _restante(prazo_final)
                    if sock is not None and restante is not None:
                        sock.settimeout(min(politica.timeout, restante))
                    chunk = response.read1(min(65536, politica.max_bytes + 1 - len(chunks)))
                    if not chunk:
                        break
                    chunks.extend(chunk)
                _restante(prazo_final)
                body = bytes(chunks)
            if len(body) > politica.max_bytes:
                raise DiligenciaRespostaInvalida("Resposta acima do limite permitido.")
            return status, body, retry_after
        finally:
            connection.close()

    def get_json(
        self,
        origem: DiligenciaOrigem,
        caminho: str,
        *,
        params: Mapping[str, str | int] | None = None,
        headers: Mapping[str, str] | None = None,
        cache: bool = True,
        prazo_final: float | None = None,
        orcamento: OrcamentoTentativas | None = None,
    ) -> Any:
        return self._consultar(
            origem,
            caminho,
            params=params,
            headers=headers,
            cache=cache,
            prazo_final=prazo_final,
            orcamento=orcamento,
        )

    def get_xml(
        self,
        origem: DiligenciaOrigem,
        caminho: str,
        *,
        params: Mapping[str, str | int] | None = None,
        headers: Mapping[str, str] | None = None,
        cache: bool = False,
        prazo_final: float | None = None,
        orcamento: OrcamentoTentativas | None = None,
    ) -> ElementTree.Element:
        if cache:
            raise DiligenciaEntradaInvalida("Cache XML não permitido.")
        return self._consultar(
            origem,
            caminho,
            params=params,
            headers=headers,
            cache=False,
            xml=True,
            prazo_final=prazo_final,
            orcamento=orcamento,
        )

    def _consultar(
        self,
        origem: DiligenciaOrigem,
        caminho: str,
        *,
        params: Mapping[str, str | int] | None,
        headers: Mapping[str, str] | None,
        cache: bool,
        xml: bool = False,
        prazo_final: float | None = None,
        orcamento: OrcamentoTentativas | None = None,
    ) -> Any:
        if prazo_final is not None and (
            type(prazo_final) not in (int, float) or not math.isfinite(prazo_final)
        ):
            raise DiligenciaEntradaInvalida("Prazo inválido.")
        if orcamento is not None and not isinstance(orcamento, OrcamentoTentativas):
            raise DiligenciaEntradaInvalida("Orçamento inválido.")
        _restante(prazo_final)
        if not isinstance(origem, DiligenciaOrigem):
            raise DiligenciaEntradaInvalida("Origem não permitida.")
        if (
            not isinstance(caminho, str)
            or not re.fullmatch(r"/[A-Za-z0-9._~/-]*", caminho)
            or "//" in caminho
            or any(part in {".", ".."} for part in caminho.split("/"))
        ):
            raise DiligenciaEntradaInvalida("Caminho inválido.")
        request_headers = {
            "Accept": "application/xml, text/xml" if xml else "application/json",
            "User-Agent": "DZ23-Diligencia/1",
        }
        for name, value in (headers or {}).items():
            if (
                name.lower() not in {"authorization", "chave-api-dados"}
                or origem != DiligenciaOrigem.CGU
                or not isinstance(value, str)
                or not value
                or any(ord(c) < 32 or ord(c) > 126 for c in value)
            ):
                raise DiligenciaEntradaInvalida("Cabeçalho de autorização inválido.")
            request_headers[name.lower()] = value
        if params and any(
            not isinstance(k, str) or type(v) not in (str, int) for k, v in params.items()
        ):
            raise DiligenciaEntradaInvalida("Parâmetros inválidos.")
        query = urlencode(params or {})
        target = caminho + ("?" + query if query else "")
        if len(target) > 8192:
            raise DiligenciaEntradaInvalida("Consulta acima do limite permitido.")
        politica = self._politicas.get(origem, PoliticaDiligencia())
        has_key = any(k.lower() == "key" for k in (params or {}))
        cacheable = (
            cache and not headers and not has_key and politica.ttl > 0 and self._max_cache > 0
        )
        key = hashlib.sha256((origem.value + "\0" + target).encode()).digest()
        if cacheable:
            with self._lock:
                entry = self._cache.get(key)
                if entry and entry[0] > monotonic():
                    self._cache.move_to_end(key)
                    return json.loads(entry[1])
                if entry:
                    self._cache_bytes -= len(self._cache.pop(key)[1])
        for attempt in range(politica.tentativas):
            _restante(prazo_final)
            if orcamento is not None:
                orcamento.consumir()
            self._reservar(origem, politica)
            try:
                if prazo_final is None:
                    status, body, retry_after = self._get(
                        _HOSTS[origem], target, request_headers, politica
                    )
                else:
                    status, body, retry_after = self._get(
                        _HOSTS[origem], target, request_headers, politica, prazo_final=prazo_final
                    )
            except (OSError, http.client.HTTPException):
                _restante(prazo_final)
                raise DiligenciaIndisponivel("Falha de comunicação com a fonte.") from None
            _restante(prazo_final)
            if 300 <= status < 400:
                raise DiligenciaRedirecionamento("Redirecionamento recusado.")
            if status == 429 or 500 <= status < 600:
                delay = min(politica.backoff * 2**attempt, politica.espera_maxima)
                if (
                    retry_after
                    and len(retry_after) <= 6
                    and retry_after.isascii()
                    and retry_after.isdigit()
                ):
                    requested = int(retry_after)
                    if requested > politica.espera_maxima:
                        if status == 429:
                            raise DiligenciaLimite(requested)
                        raise DiligenciaHTTPStatus(status)
                    delay = max(delay, requested)
                if attempt + 1 < politica.tentativas:
                    restante = _restante(prazo_final)
                    if restante is not None and delay >= restante:
                        raise DiligenciaPrazoExcedido("Prazo insuficiente para nova tentativa.")
                    sleep(delay)
                    continue
                if status == 429:
                    raise DiligenciaLimite(delay)
            if not 200 <= status < 300:
                raise DiligenciaHTTPStatus(status)
            if xml:
                return _xml_seguro(body)
            try:
                result = json.loads(body)
            except (ValueError, UnicodeError, RecursionError):
                raise DiligenciaRespostaInvalida("A fonte não retornou JSON válido.") from None
            if cacheable and len(body) <= self._max_cache_bytes:
                with self._lock:
                    old = self._cache.pop(key, None)
                    if old:
                        self._cache_bytes -= len(old[1])
                    self._cache[key] = (monotonic() + politica.ttl, body)
                    self._cache_bytes += len(body)
                    while (
                        len(self._cache) > self._max_cache
                        or self._cache_bytes > self._max_cache_bytes
                    ):
                        self._cache_bytes -= len(self._cache.popitem(last=False)[1][1])
            return result
        raise DiligenciaIndisponivel("Consulta não concluída.")
