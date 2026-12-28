"""Orquestra consultas jurídicas a provedores permitidos no servidor."""

from __future__ import annotations

import re
from collections import OrderedDict
from concurrent.futures import Future
from concurrent.futures import TimeoutError as FutureTimeout
from contextvars import ContextVar
from dataclasses import asdict
from datetime import UTC, datetime
from functools import wraps
from pathlib import Path
from threading import BoundedSemaphore, Lock, Thread
from time import monotonic
from typing import Annotated, Literal
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, JsonValue, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from . import datajud
from .diligencia_apoio import (
    consultar_estados_ibge,
    consultar_municipios_ibge,
    consultar_sancoes_cgu,
)
from .diligencia_catalogo import CATALOGO, EstadoConector
from .diligencia_http import (
    ClienteDiligenciaHTTP,
    DiligenciaEntradaInvalida,
    DiligenciaErro,
    DiligenciaHTTPStatus,
    DiligenciaIndisponivel,
    DiligenciaLimite,
    DiligenciaOrcamentoEsgotado,
    DiligenciaOrigem,
    DiligenciaPrazoExcedido,
    OrcamentoTentativas,
)
from .errors import ProblemHTTPError, problem_response
from .tenant_context import CasesReadContext

router = APIRouter(prefix="/api/diligencia", tags=["Diligência"])


class DiligenciaSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[4] / ".env", extra="ignore"
    )

    transparencia_api_url: str = "https://api.portaldatransparencia.gov.br"
    transparencia_api_key: SecretStr | None = Field(default=None, repr=False)
    dados_gov_api_url: str = "https://dados.gov.br"
    querido_diario_api_url: str = "https://api.queridodiario.ok.org.br"
    brasil_api_base_url: str = "https://brasilapi.com.br/api"
    via_cep_base_url: str = "https://viacep.com.br"
    ibge_api_base_url: str = "https://servicodados.ibge.gov.br/api"
    lexml_oai_base_url: str = ""
    lexml_web_url: str = "https://www.lexml.gov.br"
    camara_api_base_url: str = "https://dadosabertos.camara.leg.br/api/v2"
    senado_api_base_url: str = "https://legis.senado.leg.br/dadosabertos"
    google_books_api_url: str = "https://www.googleapis.com/books/v1/volumes"
    google_books_api_key: SecretStr | None = Field(default=None, repr=False)
    open_library_api_url: str = "https://openlibrary.org"
    openalex_api_url: str = "https://api.openalex.org"
    crossref_api_url: str = "https://api.crossref.org"


def get_diligencia_settings() -> DiligenciaSettings:
    return DiligenciaSettings()


Modo = Literal["cnj", "termo", "cnpj", "cep"]


class DiligenciaEntrada(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    modo: Modo
    valor: str = Field(min_length=1, max_length=200)
    tribunal_indice: str | None = Field(default=None, alias="tribunalIndice", max_length=40)
    conectores: list[str] | None = Field(default=None, max_length=23)

    @field_validator("valor")
    @classmethod
    def clean_text(cls, value: str) -> str:
        value = value.strip()
        if not value or any(ord(char) < 32 for char in value):
            raise ValueError("Informe um valor sem caracteres de controle.")
        return value


class FonteDiligencia(BaseModel):
    conector: str
    estado: Literal[
        "OK",
        "SEM_RESULTADOS",
        "INDISPONIVEL",
        "NAO_CONFIGURADO",
        "REQUER_CHAVE",
        "NAO_ENCONTRADO",
        "LIMITE",
        "CREDENCIAL_RECUSADA",
        "ACESSO_NEGADO",
    ]
    dados: list[dict[str, JsonValue]] = Field(default_factory=list)
    aviso: str | None = None


class AtalhoExterno(BaseModel):
    nome: str
    url: str
    rel: str = "noopener noreferrer"


class DiligenciaResposta(BaseModel):
    modo: Modo
    fontes: list[FonteDiligencia]
    external_fallback_required: bool = False
    atalhos: list[AtalhoExterno] = Field(default_factory=list)


def normalize_identifier(modo: Modo, value: str) -> str:
    if modo == "termo":
        if len(value) < 3:
            raise ValueError("Informe um termo com pelo menos três caracteres.")
        return value
    if not re.fullmatch(r"[A-Za-z0-9.\-/\s]+", value):
        raise ValueError("Formato de identificador inválido.")
    clean = re.sub(r"[.\-/\s]", "", value).upper()
    pattern = {"cnj": r"[0-9]{20}", "cnpj": r"[A-Z0-9]{12}[0-9]{2}", "cep": r"[0-9]{8}"}[modo]
    if not re.fullmatch(pattern, clean):
        raise ValueError("Formato de identificador inválido.")
    return clean


def validate_court(number: str, requested: str | None) -> str:
    alias = datajud.court_alias(number)
    if alias is None:
        raise ValueError("Tribunal sem índice DataJud suportado.")
    if requested is not None and requested != "api_publica_" + alias:
        raise ValueError("O índice informado diverge do número CNJ.")
    return alias


_CLIENT = ClienteDiligenciaHTTP()
_LIMIT = datajud.LocalRateLimit()
_LOCK = Lock()
_CAPACIDADE = BoundedSemaphore(8)
_PRAZO_SEGUNDOS = 10
_MAX_TENTATIVAS = 6
_OPERACAO: ContextVar[tuple[float, OrcamentoTentativas] | None] = ContextVar(
    "diligencia_operacao", default=None
)
_VAGAS_FONTES = {origem.value: BoundedSemaphore(2) for origem in DiligenciaOrigem}
_VAGAS_FONTES["datajud_cnj"] = BoundedSemaphore(2)


def _executar_fonte(origem: str, prazo: float, func):
    """Limita a espera do solicitante e o número de operações pendentes por fonte.

    Uma operação de rede bloqueada pode continuar na thread até o sistema operacional
    liberá-la. A vaga só é devolvida quando a operação termina.
    """
    restante = prazo - monotonic()
    if restante <= 0:
        raise DiligenciaPrazoExcedido("Prazo da consulta excedido.")
    vaga = _VAGAS_FONTES[origem]
    if not vaga.acquire(blocking=False):
        raise DiligenciaLimite(1)
    futuro = Future()

    def executar():
        try:
            if monotonic() >= prazo:
                raise DiligenciaPrazoExcedido("Prazo da consulta excedido.")
            resultado = func()
        except Exception as exc:
            vaga.release()
            futuro.set_exception(exc)
        else:
            vaga.release()
            futuro.set_result(resultado)

    try:
        Thread(target=executar, daemon=True, name="dz23-diligencia-fonte").start()
    except RuntimeError:
        vaga.release()
        raise DiligenciaIndisponivel("Capacidade da fonte esgotada.") from None
    try:
        return futuro.result(timeout=max(0, prazo - monotonic()))
    except FutureTimeout:
        raise DiligenciaPrazoExcedido("Prazo da consulta excedido.") from None


class _ClienteLimitado:
    def __init__(self, cliente, operacao):
        self.cliente = cliente
        self.prazo, self.orcamento = operacao

    def get_json(self, *args, **kwargs):
        return _executar_fonte(
            str(args[0]),
            self.prazo,
            lambda: self.cliente.get_json(
                *args, **kwargs, prazo_final=self.prazo, orcamento=self.orcamento
            ),
        )

    def get_xml(self, *args, **kwargs):
        return _executar_fonte(
            str(args[0]),
            self.prazo,
            lambda: self.cliente.get_xml(
                *args, **kwargs, prazo_final=self.prazo, orcamento=self.orcamento
            ),
        )


def _cliente_limitado():
    operacao = _OPERACAO.get()
    return _ClienteLimitado(_CLIENT, operacao) if operacao else _CLIENT


def limitar_operacao(func):
    @wraps(func)
    def executar(*args, **kwargs):
        token = _OPERACAO.set((monotonic() + _PRAZO_SEGUNDOS, OrcamentoTentativas(_MAX_TENTATIVAS)))
        try:
            return func(*args, **kwargs)
        finally:
            _OPERACAO.reset(token)

    return executar


def capacidade_diligencia():
    if not _CAPACIDADE.acquire(blocking=False):
        raise HTTPException(
            status_code=503, detail="Capacidade de consulta temporariamente esgotada."
        )
    try:
        yield
    finally:
        _CAPACIDADE.release()


_CNJ_CACHE: OrderedDict[tuple[str, str], tuple[float, bytes]] = OrderedDict()
_VERIFIED: dict[str, tuple[float, str]] = {}
_LINKS = [
    AtalhoExterno(nome="Jusbrasil", url="https://www.jusbrasil.com.br/busca"),
    AtalhoExterno(nome="Escavador", url="https://www.escavador.com/"),
    AtalhoExterno(nome="Querido Diário", url="https://queridodiario.ok.org.br/"),
    AtalhoExterno(nome="LexML", url="https://www.lexml.gov.br/"),
    AtalhoExterno(
        nome="Receita Federal / CNPJ",
        url="https://solucoes.receita.fazenda.gov.br/Servicos/cnpjreva/Cnpjreva_Solicitacao.asp",
    ),
]
_BASES = {
    "querido_diario": ("querido_diario_api_url", "https://api.queridodiario.ok.org.br"),
    "camara_dados_abertos": ("camara_api_base_url", "https://dadosabertos.camara.leg.br/api/v2"),
    "senado_dados_abertos": ("senado_api_base_url", "https://legis.senado.leg.br/dadosabertos"),
    "dados_gov_br": ("dados_gov_api_url", "https://dados.gov.br"),
    "brasil_api": ("brasil_api_base_url", "https://brasilapi.com.br/api"),
    "viacep": ("via_cep_base_url", "https://viacep.com.br"),
    "ibge_localidades": ("ibge_api_base_url", "https://servicodados.ibge.gov.br/api"),
    "portal_transparencia_cgu": (
        "transparencia_api_url",
        "https://api.portaldatransparencia.gov.br",
    ),
    "lexml_br": ("lexml_web_url", "https://www.lexml.gov.br"),
    "google_books": ("google_books_api_url", "https://www.googleapis.com/books/v1/volumes"),
    "open_library": ("open_library_api_url", "https://openlibrary.org"),
    "openalex": ("openalex_api_url", "https://api.openalex.org"),
    "crossref": ("crossref_api_url", "https://api.crossref.org"),
}
_TERM_ADAPTERS = (
    "querido_diario",
    "camara_dados_abertos",
    "senado_dados_abertos",
    "dados_gov_br",
    "lexml_br",
    "google_books",
    "open_library",
    "openalex",
    "crossref",
)

# Identificadores numéricos longos não são termos seguros para envio a terceiros.
_IDENTIFICADOR_PESSOAL = re.compile(r"(?<!\d)(?:\d(?:[^\w]|_)*){10,}\d(?!\d)")


def configured(settings: DiligenciaSettings, connector: str) -> bool:
    if connector not in _BASES:
        return False
    field, expected = _BASES[connector]
    return getattr(settings, field).rstrip("/") == expected


def _rows(
    payload: object, key: str | None, fields: dict[str, str]
) -> list[dict[str, str | int | None]]:
    data = payload.get(key) if key and isinstance(payload, dict) else payload
    if not isinstance(data, list):
        raise ValueError("Formato da fonte inválido.")
    rows = []
    for item in data[:20]:
        if not isinstance(item, dict):
            raise ValueError("Registro da fonte inválido.")
        row = {}
        for target, source in fields.items():
            value = item.get(source)
            if isinstance(value, str):
                row[target] = value[:500]
            elif type(value) is int:
                row[target] = value
        if row:
            rows.append(row)
    return rows


def _source(connector: str, rows: list[dict[str, JsonValue]]) -> FonteDiligencia:
    return FonteDiligencia(
        conector=connector, estado="OK" if rows else "SEM_RESULTADOS", dados=rows
    )


def _bibliographic(connector: str, term: str, settings: DiligenciaSettings) -> FonteDiligencia:
    if connector == "google_books":
        if (
            not settings.google_books_api_key
            or not settings.google_books_api_key.get_secret_value()
        ):
            return FonteDiligencia(conector=connector, estado="REQUER_CHAVE")
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.GOOGLE_BOOKS,
            "/books/v1/volumes",
            params={
                "q": term,
                "maxResults": 5,
                "key": settings.google_books_api_key.get_secret_value(),
            },
            cache=False,
        )
        if not isinstance(payload, dict):
            raise ValueError("Formato da fonte inválido.")
        items = payload.get("items", [])
        if not isinstance(items, list):
            raise ValueError("Formato da fonte inválido.")
        rows = []
        for item in items[:5]:
            if not isinstance(item, dict) or not isinstance(item.get("volumeInfo"), dict):
                raise ValueError("Registro da fonte inválido.")
            info = item["volumeInfo"]
            row = _rows(
                [info], None, {"titulo": "title", "editora": "publisher", "data": "publishedDate"}
            )
            if row:
                identifier = item.get("id")
                if isinstance(identifier, str) and re.fullmatch(
                    r"[A-Za-z0-9_-]{1,100}", identifier
                ):
                    row[0]["id"] = identifier
                    row[0]["url"] = "https://books.google.com/books?id=" + identifier
                authors = info.get("authors")
                if isinstance(authors, list):
                    row[0]["autores"] = [a[:200] for a in authors[:5] if isinstance(a, str)]
                rows.append(row[0])
        return _source(connector, rows)
    if connector == "open_library":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.OPEN_LIBRARY,
            "/search.json",
            params={"q": term, "limit": 5, "fields": "key,title,first_publish_year"},
            cache=False,
        )
        return _source(
            connector,
            _rows(payload, "docs", {"id": "key", "titulo": "title", "ano": "first_publish_year"}),
        )
    if connector == "openalex":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.OPENALEX,
            "/works",
            params={
                "search": term,
                "per-page": 5,
                "select": "id,display_name,publication_year,doi",
            },
            cache=False,
        )
        return _source(
            connector,
            _rows(
                payload,
                "results",
                {"id": "id", "titulo": "display_name", "ano": "publication_year", "doi": "doi"},
            ),
        )
    payload = _cliente_limitado().get_json(
        DiligenciaOrigem.CROSSREF,
        "/works",
        params={"query.bibliographic": term, "rows": 5, "select": "DOI,title,publisher"},
        cache=False,
    )
    if not isinstance(payload, dict) or not isinstance(payload.get("message"), dict):
        raise ValueError("Formato da fonte inválido.")
    items = payload["message"].get("items")
    if not isinstance(items, list):
        raise ValueError("Formato da fonte inválido.")
    rows = []
    for item in items[:5]:
        if not isinstance(item, dict):
            raise ValueError("Registro da fonte inválido.")
        title = item.get("title")
        normalized = dict(item)
        normalized["title"] = title[0] if isinstance(title, list) and title else ""
        rows.extend(
            _rows([normalized], None, {"doi": "DOI", "titulo": "title", "editora": "publisher"})
        )
        doi = normalized.get("DOI")
        if rows and isinstance(doi, str) and re.fullmatch(r"10\.[0-9]{4,9}/\S{1,400}", doi):
            rows[-1]["url"] = "https://doi.org/" + quote(doi, safe="/")
    return _source(connector, rows)


def _lexml(term: str) -> FonteDiligencia:
    escaped = term.replace("\\", "\\\\").replace('"', '\\"')
    root = _cliente_limitado().get_xml(
        DiligenciaOrigem.LEXML,
        "/busca/SRU",
        params={
            "operation": "searchRetrieve",
            "version": "1.1",
            "query": f'dc.title any "{escaped}"',
            "recordSchema": "dc",
            "maximumRecords": 5,
        },
    )

    def local(tag: str) -> str:
        return tag.rsplit("}", 1)[-1]

    if local(root.tag) != "searchRetrieveResponse" or any(
        local(node.tag) == "diagnostic" for node in root.iter()
    ):
        raise ValueError("Resposta SRU inválida.")
    rows = []
    for record in (node for node in root.iter() if local(node.tag) == "record"):
        row = {}
        for node in record.iter():
            key = {"title": "titulo", "identifier": "id", "date": "data"}.get(local(node.tag))
            if key and node.text and key not in row:
                row[key] = node.text[:500]
        if row:
            rows.append(row)
        if len(rows) == 5:
            break
    return _source("lexml_br", rows)


def _term(connector: str, term: str, settings: DiligenciaSettings) -> FonteDiligencia:
    if connector in ("google_books", "open_library", "openalex", "crossref"):
        return _bibliographic(connector, term, settings)
    if connector == "lexml_br":
        return _lexml(term)
    if connector == "querido_diario":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.QUERIDO_DIARIO,
            "/gazettes",
            params={"querystring": term, "size": 5, "excerpt_size": 300, "number_of_excerpts": 1},
            cache=False,
        )
        rows = _rows(
            payload,
            "gazettes",
            {"territorio": "territory_name", "data": "date", "edicao": "edition"},
        )
    elif connector == "camara_dados_abertos":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.CAMARA,
            "/api/v2/proposicoes",
            params={"keywords": term, "itens": 5},
            cache=False,
        )
        rows = _rows(
            payload,
            "dados",
            {"id": "id", "tipo": "siglaTipo", "numero": "numero", "ano": "ano", "ementa": "ementa"},
        )
    elif connector == "senado_dados_abertos":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.SENADO,
            "/dadosabertos/materia/pesquisa/lista.json",
            params={"palavraChave": term},
            cache=False,
        )
        if not isinstance(payload, dict):
            raise ValueError("Formato da fonte inválido.")
        try:
            items = payload["PesquisaBasicaMateria"]["Materias"]["Materia"]
        except (KeyError, TypeError):
            raise ValueError("Formato da fonte inválido.") from None
        rows = _rows(
            items,
            None,
            {
                "id": "Codigo",
                "sigla": "Sigla",
                "numero": "Numero",
                "ano": "Ano",
                "ementa": "Ementa",
            },
        )
    else:
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.DADOS_GOV,
            "/dados/api/publico/conjuntos-dados",
            params={"nomeConjuntoDados": term},
            cache=False,
        )
        rows = _rows(payload, None, {"id": "id", "titulo": "title", "descricao": "notes"})
        if any(not row.get("titulo") for row in rows):
            raise ValueError("Fonte sem título válido.")
    return _source(connector, rows)


def _support(
    connector: str, mode: Modo, value: str, settings: DiligenciaSettings
) -> FonteDiligencia:
    if mode == "cnpj" and connector == "portal_transparencia_cgu":
        if (
            not settings.transparencia_api_key
            or not settings.transparencia_api_key.get_secret_value()
        ):
            return FonteDiligencia(conector=connector, estado="REQUER_CHAVE")
        sanctions = []
        for register in ("ceis", "cnep"):
            sanctions.extend(
                asdict(item)
                for item in consultar_sancoes_cgu(
                    _cliente_limitado(), value, settings.transparencia_api_key, register
                )
            )
        result = _source(connector, sanctions)
        result.aviso = (
            "Consulta à primeira página de CEIS e CNEP. "
            "Ausência de registros não comprova ausência de sanções."
        )
        return result
    if mode == "cep" and connector == "viacep":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.VIACEP, f"/ws/{value}/json/", cache=False
        )
        if isinstance(payload, dict) and payload.get("erro") in (True, "true"):
            return _source(connector, [])
        fields = {
            "cep": "cep",
            "logradouro": "logradouro",
            "bairro": "bairro",
            "cidade": "localidade",
            "uf": "uf",
            "ibge": "ibge",
        }
    elif mode == "cep" and connector == "brasil_api":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.BRASILAPI, f"/api/cep/v1/{value}", cache=False
        )
        fields = {
            "cep": "cep",
            "logradouro": "street",
            "bairro": "neighborhood",
            "cidade": "city",
            "uf": "state",
        }
    elif mode == "cnpj" and connector == "brasil_api":
        payload = _cliente_limitado().get_json(
            DiligenciaOrigem.BRASILAPI, f"/api/cnpj/v1/{value}", cache=False
        )
        fields = {
            "cnpj": "cnpj",
            "razao_social": "razao_social",
            "nome_fantasia": "nome_fantasia",
            "situacao": "descricao_situacao_cadastral",
        }
    else:
        raise ValueError("Adaptador não disponível para o modo.")
    if not isinstance(payload, dict):
        raise ValueError("Formato da fonte inválido.")
    return _source(connector, _rows([payload], None, fields))


def _cnj(value: str, requested: str | None, tenant: str) -> FonteDiligencia:
    alias = validate_court(value, requested)
    settings = datajud.get_datajud_settings()
    if (
        not settings.uso_autorizado
        or not settings.autorizacao_referencia.strip()
        or not settings.api_key
    ):
        return FonteDiligencia(conector="datajud_cnj", estado="NAO_CONFIGURADO")
    key = (tenant, value)
    with _LOCK:
        entry = _CNJ_CACHE.get(key)
        if entry and entry[0] > monotonic():
            _CNJ_CACHE.move_to_end(key)
            return _cnj_source(datajud.RespostaDataJud.model_validate_json(entry[1]))
        if entry:
            del _CNJ_CACHE[key]
    operacao = _OPERACAO.get()
    if operacao:
        prazo, orcamento = operacao

        def consultar():
            orcamento.consumir()
            return datajud.fetch_datajud(settings, alias, value)

        payload = _executar_fonte("datajud_cnj", prazo, consultar)
    else:
        payload = datajud.fetch_datajud(settings, alias, value)
    response = datajud.parse_results(payload, value, alias)
    with _LOCK:
        _CNJ_CACHE[key] = (monotonic() + 60, response.model_dump_json().encode())
        _CNJ_CACHE.move_to_end(key)
        while len(_CNJ_CACHE) > 128:
            _CNJ_CACHE.popitem(last=False)
    # Movimentos são achatados para o contrato genérico de diligência.
    return _cnj_source(response)


def _cnj_source(response: datajud.RespostaDataJud) -> FonteDiligencia:
    rows = [item.model_dump(mode="json") for item in response.resultados]
    return _source("datajud_cnj", rows)


def _failure(request: Request, status: int, code: str, detail: str) -> ProblemHTTPError:
    return ProblemHTTPError(
        problem_response(
            request, status=status, code=code, title="Diligência indisponível", detail=detail
        )
    )


@router.post("", response_model=DiligenciaResposta, dependencies=[Depends(capacidade_diligencia)])
@limitar_operacao
def consultar_diligencia(
    body: DiligenciaEntrada,
    request: Request,
    context: CasesReadContext,
    settings: Annotated[DiligenciaSettings, Depends(get_diligencia_settings)],
) -> DiligenciaResposta:
    try:
        value = normalize_identifier(body.modo, body.valor)
        if body.tribunal_indice and body.modo != "cnj":
            raise ValueError("tribunalIndice só é aceito no modo CNJ.")
        if body.modo == "cnj":
            validate_court(value, body.tribunal_indice)
        allowed = {
            "cnj": ("datajud_cnj",),
            "termo": _TERM_ADAPTERS,
            "cnpj": ("brasil_api", "portal_transparencia_cgu"),
            "cep": ("viacep", "brasil_api"),
        }[body.modo]
        if body.conectores is not None and (
            len(set(body.conectores)) != len(body.conectores)
            or any(c not in allowed for c in body.conectores)
        ):
            raise ValueError("Conector incompatível com o modo de consulta.")
    except ValueError as exc:
        raise _failure(request, 422, "diligencia_invalid", str(exc)) from exc
    if not _LIMIT.allow((str(context.tenant_id), context.subject)):
        raise _failure(request, 429, "diligencia_rate_limited", "Limite de consultas atingido.")
    # Pesquisa textual é encaminhada somente às fontes explicitamente escolhidas.
    selected = (
        body.conectores
        if body.conectores is not None
        else (
            [] if body.modo == "termo" else ["brasil_api"] if body.modo == "cnpj" else list(allowed)
        )
    )
    # CPF não é modalidade pública de busca. Não o encaminhamos a terceiros.
    if body.modo == "termo" and _IDENTIFICADOR_PESSOAL.search(value):
        selected = []
    results = []
    for connector in selected:
        if connector != "datajud_cnj" and not configured(settings, connector):
            results.append(FonteDiligencia(conector=connector, estado="NAO_CONFIGURADO"))
            continue
        try:
            if body.modo == "cnj":
                result = _cnj(value, body.tribunal_indice, str(context.tenant_id))
            elif body.modo == "termo":
                result = _term(connector, value, settings)
            else:
                result = _support(connector, body.modo, value, settings)
        except (DiligenciaLimite, DiligenciaOrcamentoEsgotado):
            result = FonteDiligencia(conector=connector, estado="LIMITE")
        except DiligenciaPrazoExcedido:
            result = FonteDiligencia(conector=connector, estado="INDISPONIVEL")
        except DiligenciaHTTPStatus as exc:
            state = {
                401: "CREDENCIAL_RECUSADA",
                403: "ACESSO_NEGADO",
                404: "NAO_ENCONTRADO",
                429: "LIMITE",
            }.get(exc.status, "INDISPONIVEL")
            result = FonteDiligencia(conector=connector, estado=state)
        except (DiligenciaErro, datajud.DataJudUpstreamError, ValueError):
            result = FonteDiligencia(conector=connector, estado="INDISPONIVEL")
        if result.estado in ("OK", "SEM_RESULTADOS"):
            with _LOCK:
                _VERIFIED[connector] = (monotonic(), datetime.now(UTC).isoformat())
        results.append(result)
        # Fallback de CEP só consulta o provedor seguinte se necessário.
        if body.modo == "cep" and result.estado == "OK":
            break
    fallback = body.modo == "termo" or not any(r.estado == "OK" for r in results)
    return DiligenciaResposta(
        modo=body.modo,
        fontes=results,
        external_fallback_required=fallback,
        atalhos=_LINKS if fallback else [],
    )


@router.get("/catalogo")
def catalogo_diligencia(
    context: CasesReadContext,
    settings: Annotated[DiligenciaSettings, Depends(get_diligencia_settings)],
) -> list[dict]:
    del context
    with _LOCK:
        verified = {k: v[1] for k, v in _VERIFIED.items() if monotonic() - v[0] < 300}
    result = []
    for c in CATALOGO:
        ready = configured(settings, c.id)
        if c.id == "datajud_cnj":
            datajud_settings = datajud.get_datajud_settings()
            ready = bool(
                datajud_settings.uso_autorizado
                and datajud_settings.autorizacao_referencia.strip()
                and datajud_settings.api_key
            )
        if c.id == "google_books":
            ready = ready and bool(
                settings.google_books_api_key and settings.google_books_api_key.get_secret_value()
            )
        if c.id == "portal_transparencia_cgu":
            ready = ready and bool(settings.transparencia_api_key)
        state = c.estado_inicial
        if ready and c.id in verified:
            state = EstadoConector.ACTIVE
        result.append(
            {
                "id": c.id,
                "nome": c.nome,
                "tipo": c.tipo.value,
                "categoria": c.categoria.value,
                "estado": state.value,
                "documentacao_url": c.documentacao_url,
                "configurado": ready,
                "verificado_em": verified.get(c.id) if ready else None,
                "descricao": c.descricao,
            }
        )
    return result


@router.get("/localidades", dependencies=[Depends(capacidade_diligencia)])
@limitar_operacao
def localidades_diligencia(
    request: Request,
    context: CasesReadContext,
    settings: Annotated[DiligenciaSettings, Depends(get_diligencia_settings)],
    uf: str | None = None,
) -> dict:
    if not configured(settings, "ibge_localidades"):
        raise _failure(request, 503, "ibge_not_configured", "Fonte não configurada.")
    if not _LIMIT.allow((str(context.tenant_id), context.subject)):
        raise _failure(request, 429, "diligencia_rate_limited", "Limite de consultas atingido.")
    try:
        items = (
            consultar_municipios_ibge(_cliente_limitado(), uf)
            if uf is not None
            else consultar_estados_ibge(_cliente_limitado())
        )
    except DiligenciaLimite as exc:
        raise _failure(request, 429, "ibge_rate_limited", "Limite da fonte atingido.") from exc
    except DiligenciaHTTPStatus as exc:
        status = 429 if exc.status == 429 else 503
        raise _failure(request, status, "ibge_unavailable", "Fonte indisponível.") from exc
    except DiligenciaErro as exc:
        if isinstance(exc, DiligenciaEntradaInvalida):
            raise _failure(request, 422, "ibge_invalid", "UF inválida.") from exc
        raise _failure(request, 503, "ibge_unavailable", "Fonte indisponível.") from exc
    with _LOCK:
        _VERIFIED["ibge_localidades"] = (monotonic(), datetime.now(UTC).isoformat())
    return {"fonte": "ibge_localidades", "dados": [asdict(item) for item in items]}
