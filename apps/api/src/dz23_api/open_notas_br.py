"""Adaptador interno opcional para a rota DZ23 do motor local open_notas_br."""

from __future__ import annotations

import ipaddress
import json
import re
from collections.abc import Callable
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from http.client import HTTPException
from typing import Protocol
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener
from uuid import UUID

from dz23_api.fiscal_policy import FiscalTenantPolicy

_CAMINHO = "/v1/integracoes/dz23/vendas"
_LIMITE_RESPOSTA = 65536


@dataclass(frozen=True, repr=False)
class ClienteTomador:
    nome: str | None = None
    documento: str | None = None
    email: str | None = None


@dataclass(frozen=True, repr=False)
class Venda:
    evento_id: str
    valor: Decimal
    descricao: str
    competencia: str | None = None
    data_competencia: date | None = None
    cliente: ClienteTomador | None = None
    pedido_id: str | None = None

    def payload(self) -> dict[str, object]:
        """Serializa apenas campos documentados, sem tenant no corpo."""
        if not isinstance(self.evento_id, str) or not self.evento_id.strip():
            raise ValueError("evento_id obrigatório")
        if not isinstance(self.descricao, str) or not self.descricao.strip():
            raise ValueError("descricao obrigatória")
        if (
            not isinstance(self.valor, Decimal)
            or not self.valor.is_finite()
            or self.valor <= 0
            or self.valor.as_tuple().exponent < -2
        ):
            raise ValueError("valor deve ser Decimal positivo com até duas casas")
        if self.competencia is not None:
            if not re.fullmatch(r"[0-9]{4}-(0[1-9]|1[0-2])", self.competencia):
                raise ValueError("competencia inválida")
            if self.competencia.startswith("0000"):
                raise ValueError("competencia inválida")
        if self.data_competencia is not None:
            if type(self.data_competencia) is not date:
                raise ValueError("data_competencia inválida")
            if self.competencia and self.data_competencia.isoformat()[:7] != self.competencia:
                raise ValueError("data_competencia diverge da competencia")
        resultado: dict[str, object] = {
            "evento_id": self.evento_id,
            "valor": format(self.valor, "f"),
            "descricao": self.descricao,
        }
        if self.competencia is not None:
            resultado["competencia"] = self.competencia
        if self.data_competencia is not None:
            resultado["data_competencia"] = self.data_competencia.isoformat()
        if self.cliente is not None:
            resultado["cliente"] = {
                k: v
                for k, v in (
                    ("nome", self.cliente.nome),
                    ("documento", self.cliente.documento),
                    ("email", self.cliente.email),
                )
                if v is not None
            }
        if self.pedido_id is not None:
            resultado["pedido_id"] = self.pedido_id
        return resultado


@dataclass(frozen=True, repr=False)
class ResultadoVenda:
    parceiro: str
    evento_id: str
    idempotency_key: str
    status: str
    ja_existia: bool
    invoice_id: str
    chave: str | None


@dataclass(frozen=True, repr=False)
class RespostaHTTP:
    status: int
    corpo: bytes


class Transporte(Protocol):
    def __call__(
        self, url: str, headers: dict[str, str], corpo: bytes, timeout: float
    ) -> RespostaHTTP: ...


class ErroMotor(Exception):
    """Falha sanitizada. Resultado incerto exige reconciliação antes de nova emissão."""

    def __init__(
        self,
        mensagem: str,
        *,
        status_http: int | None = None,
        codigo: str | None = None,
        resultado_incerto: bool = False,
    ) -> None:
        super().__init__(mensagem)
        self.status_http = status_http
        self.codigo = codigo
        self.resultado_incerto = resultado_incerto


class _SemRedirecionamento(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _http_local(url: str, headers: dict[str, str], corpo: bytes, timeout: float) -> RespostaHTTP:
    # Não encaminhar a chave a proxies ou destinos de redirecionamento.
    opener = build_opener(ProxyHandler({}), _SemRedirecionamento())
    requisicao = Request(url, data=corpo, headers=headers, method="POST")
    try:
        with opener.open(requisicao, timeout=timeout) as resposta:
            return RespostaHTTP(resposta.status, resposta.read(_LIMITE_RESPOSTA + 1))
    except HTTPError as exc:
        with exc:
            return RespostaHTTP(exc.code, exc.read(_LIMITE_RESPOSTA + 1))


_CODIGOS_PUBLICOS = frozenset(
    {
        "IDEMPOTENCIA_CONFLITO",
        "IDEMPOTENCIA_EM_ANDAMENTO",
        "CERTIFICADO_AUSENTE",
        "CERTIFICADO_VENCIDO",
        "CERTIFICADO_AMBIGUO",
        "ESCOPO_INSUFICIENTE",
        "MUNICIPIO_NAO_ADERENTE",
    }
)


class OpenNotasBr:
    """Cliente síncrono explícito. Construir o cliente não faz chamadas HTTP."""

    def __init__(
        self,
        origem: str,
        obter_chave: Callable[[UUID], str],
        *,
        timeout: float = 15.0,
        transporte: Transporte = _http_local,
    ) -> None:
        partes = urlsplit(origem)
        try:
            endereco = ipaddress.ip_address(partes.hostname or "")
            porta = partes.port
        except ValueError:
            raise ValueError("origem deve usar IP de loopback e porta válida") from None
        if (
            partes.scheme != "http"
            or not endereco.is_loopback
            or porta is None
            or porta == 0
            or partes.username is not None
            or partes.password is not None
            or partes.path not in ("", "/")
            or partes.query
            or partes.fragment
        ):
            raise ValueError("origem deve ser HTTP de loopback com porta explícita")
        if not 0 < timeout <= 120:
            raise ValueError("timeout inválido")
        host = f"[{endereco}]" if endereco.version == 6 else str(endereco)
        self._url = f"http://{host}:{porta}{_CAMINHO}"
        self._obter_chave = obter_chave
        self._timeout = timeout
        self._transporte = transporte

    def emitir_venda(
        self,
        venda: Venda,
        *,
        policy: FiscalTenantPolicy,
        authorized_tenant_id: UUID,
    ) -> ResultadoVenda:
        # O chamador deriva a identidade no servidor. Negar antes de acessar segredos ou rede.
        policy.require(authorized_tenant_id, "open_notas_br")
        corpo = json.dumps(venda.payload(), ensure_ascii=False).encode("utf-8")
        chave = self._obter_chave(authorized_tenant_id)
        if not isinstance(chave, str) or not chave.strip() or "\r" in chave or "\n" in chave:
            raise ValueError("chave do tenant ausente ou inválida")
        try:
            resposta = self._transporte(
                self._url,
                {"Content-Type": "application/json", "X-API-Key": chave},
                corpo,
                self._timeout,
            )
        except (OSError, URLError, HTTPException):
            raise ErroMotor(
                "Falha de transporte; reconcilie o evento.", resultado_incerto=True
            ) from None
        if len(resposta.corpo) > _LIMITE_RESPOSTA:
            raise ErroMotor("Resposta excedeu o limite.", resultado_incerto=True)
        try:
            dados = json.loads(resposta.corpo)
        except (ValueError, UnicodeDecodeError):
            dados = None
        if resposta.status not in (200, 201):
            codigo = dados.get("codigo") if isinstance(dados, dict) else None
            codigo = codigo if isinstance(codigo, str) and codigo in _CODIGOS_PUBLICOS else None
            incerto = resposta.status not in (400, 401, 403, 404, 422, 429)
            raise ErroMotor(
                "O motor recusou ou não confirmou o evento.",
                status_http=resposta.status,
                codigo=codigo,
                resultado_incerto=incerto,
            )
        campos = ("parceiro", "evento_id", "idempotency_key", "status", "invoice_id")
        if (
            not isinstance(dados, dict)
            or any(not isinstance(dados.get(c), str) or not dados[c] for c in campos)
            or type(dados.get("ja_existia")) is not bool
            or (dados.get("chave") is not None and not isinstance(dados["chave"], str))
            or dados["parceiro"] != "dz23"
            or dados["evento_id"] != venda.evento_id
            or dados["idempotency_key"] != f"dz23:{venda.evento_id}"
        ):
            raise ErroMotor("Resposta incompatível; reconcilie o evento.", resultado_incerto=True)
        # O conector devolve 201 para evento novo e 200 para repetição/retomada.
        # A fatura encerrada pode estar autorizada ou cancelada na repetição.
        if (
            resposta.status == 201 and (dados["ja_existia"] or dados["status"] != "authorized")
        ) or (
            resposta.status == 200
            and (not dados["ja_existia"] or dados["status"] not in {"authorized", "cancelled"})
        ):
            raise ErroMotor("Estado incompatível; reconcilie o evento.", resultado_incerto=True)
        return ResultadoVenda(
            parceiro=dados["parceiro"],
            evento_id=dados["evento_id"],
            idempotency_key=dados["idempotency_key"],
            status=dados["status"],
            ja_existia=dados["ja_existia"],
            invoice_id=dados["invoice_id"],
            chave=dados.get("chave"),
        )
