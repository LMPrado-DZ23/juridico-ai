"""Consulta restrita de metadados públicos do DataJud."""

from __future__ import annotations

import json
import re
from collections import deque
from functools import lru_cache
from pathlib import Path
from threading import Lock
from time import monotonic
from typing import Annotated
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, build_opener
from urllib.request import Request as URLRequest

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, ConfigDict, Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from .errors import ProblemHTTPError, problem_response
from .tenant_context import CasesReadContext

router = APIRouter(prefix="/api/v1/datajud", tags=["DataJud"])
DATAJUD_ORIGIN = "https://api-publica.datajud.cnj.jus.br"
_MAX_RESPONSE_BYTES = 2 * 1024 * 1024
_STATES = (
    "tjac",
    "tjal",
    "tjap",
    "tjam",
    "tjba",
    "tjce",
    "tjdft",
    "tjes",
    "tjgo",
    "tjma",
    "tjmt",
    "tjms",
    "tjmg",
    "tjpa",
    "tjpb",
    "tjpr",
    "tjpe",
    "tjpi",
    "tjrj",
    "tjrn",
    "tjrs",
    "tjro",
    "tjrr",
    "tjsc",
    "tjse",
    "tjsp",
    "tjto",
)
_COURTS = {
    **{f"8{i:02}": name for i, name in enumerate(_STATES, 1)},
    **{f"4{i:02}": f"trf{i}" for i in range(1, 7)},
    **{f"5{i:02}": f"trt{i}" for i in range(1, 25)},
}


class DataJudSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="DATAJUD_",
        env_file=Path(__file__).resolve().parents[4] / ".env",
        extra="ignore",
    )

    api_url: str = DATAJUD_ORIGIN
    api_key: SecretStr | None = Field(default=None, repr=False)
    uso_autorizado: bool = False
    autorizacao_referencia: str = Field(default="", repr=False)

    @field_validator("api_url")
    @classmethod
    def official_origin_only(cls, value: str) -> str:
        if value.rstrip("/") != DATAJUD_ORIGIN:
            raise ValueError("A origem do DataJud deve ser a URL oficial.")
        return DATAJUD_ORIGIN

    @field_validator("api_key")
    @classmethod
    def valid_key(cls, value: SecretStr | None) -> SecretStr | None:
        if value is not None and not value.get_secret_value():
            return None
        if value is not None and any(c.isspace() for c in value.get_secret_value()):
            raise ValueError("A chave do DataJud não pode conter espaços.")
        return value


@lru_cache
def get_datajud_settings() -> DataJudSettings:
    return DataJudSettings()


class ConsultaDataJud(BaseModel):
    model_config = ConfigDict(extra="forbid")
    numero_processo: str = Field(min_length=20, max_length=40)

    @field_validator("numero_processo")
    @classmethod
    def normalize_number(cls, value: str) -> str:
        if not re.fullmatch(r"[0-9.\-\s]+", value):
            raise ValueError("Informe o número CNJ com 20 dígitos.")
        digits = re.sub(r"\D", "", value)
        if len(digits) != 20:
            raise ValueError("Informe o número CNJ com 20 dígitos.")
        return digits


class MovimentoDataJud(BaseModel):
    nome: str
    data_hora: str | None = None


class ResultadoDataJud(BaseModel):
    numero_processo: str
    tribunal: str
    classe: str | None = None
    orgao_julgador: str | None = None
    data_ajuizamento: str | None = None
    movimentos: list[MovimentoDataJud]


class RespostaDataJud(BaseModel):
    resultados: list[ResultadoDataJud]


def court_alias(number: str) -> str | None:
    # J.TR ocupa os índices 13 a 15 do número sem pontuação.
    return _COURTS.get(number[13:16])


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class DataJudUpstreamError(Exception):
    pass


def fetch_datajud(settings: DataJudSettings, alias: str, number: str) -> object:
    if alias not in _COURTS.values() or not settings.api_key:
        raise DataJudUpstreamError()
    body = json.dumps(
        {
            "query": {"match": {"numeroProcesso": number}},
            "size": 20,
            "_source": [
                "numeroProcesso",
                "classe",
                "orgaoJulgador",
                "dataAjuizamento",
                "movimentos",
            ],
        }
    ).encode("utf-8")
    request = URLRequest(
        f"{settings.api_url}/api_publica_{alias}/_search",
        data=body,
        headers={
            "Authorization": f"APIKey {settings.api_key.get_secret_value()}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with build_opener(_NoRedirect()).open(request, timeout=12) as response:
            raw = response.read(_MAX_RESPONSE_BYTES + 1)
        if len(raw) > _MAX_RESPONSE_BYTES:
            raise DataJudUpstreamError()
        return json.loads(raw)
    except (HTTPError, URLError, TimeoutError, OSError, ValueError) as exc:
        raise DataJudUpstreamError() from exc


def _text(value: object) -> str | None:
    return value.strip()[:500] if isinstance(value, str) and value.strip() else None


def _name(value: object) -> str | None:
    return _text(value.get("nome")) if isinstance(value, dict) else None


def parse_results(payload: object, number: str, alias: str) -> RespostaDataJud:
    if not isinstance(payload, dict) or not isinstance(payload.get("hits"), dict):
        raise DataJudUpstreamError()
    hits = payload["hits"].get("hits")
    if not isinstance(hits, list) or len(hits) > 20:
        raise DataJudUpstreamError()
    results: list[ResultadoDataJud] = []
    for hit in hits:
        source = hit.get("_source") if isinstance(hit, dict) else None
        if not isinstance(source, dict):
            raise DataJudUpstreamError()
        # O serviço usa match. Exigimos igualdade para não exibir outro processo.
        if source.get("numeroProcesso") != number:
            continue
        movements = source.get("movimentos")
        if movements is not None and not isinstance(movements, list):
            raise DataJudUpstreamError()
        parsed_movements = []
        for movement in (movements or [])[:1000]:
            if isinstance(movement, dict) and (name := _text(movement.get("nome"))):
                parsed_movements.append(
                    MovimentoDataJud(nome=name, data_hora=_text(movement.get("dataHora")))
                )
        results.append(
            ResultadoDataJud(
                numero_processo=number,
                tribunal=alias.upper(),
                classe=_name(source.get("classe")),
                orgao_julgador=_name(source.get("orgaoJulgador")),
                data_ajuizamento=_text(source.get("dataAjuizamento")),
                movimentos=parsed_movements,
            )
        )
    return RespostaDataJud(resultados=results)


class LocalRateLimit:
    """Limite por usuário e empresa neste processo. Produção exige limite distribuído."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._requests: dict[tuple[str, str], deque[float]] = {}

    def allow(self, key: tuple[str, str]) -> bool:
        now = monotonic()
        with self._lock:
            if key not in self._requests and len(self._requests) >= 10_000:
                self._requests = {k: v for k, v in self._requests.items() if v and v[-1] > now - 60}
                if len(self._requests) >= 10_000:
                    return False
            values = self._requests.setdefault(key, deque())
            while values and values[0] <= now - 60:
                values.popleft()
            if len(values) >= 20:
                return False
            values.append(now)
            return True


_limiter = LocalRateLimit()


def _problem(request: Request, status: int, code: str, detail: str) -> ProblemHTTPError:
    return ProblemHTTPError(
        problem_response(
            request, status=status, code=code, title="Consulta DataJud indisponível", detail=detail
        )
    )


@router.post("/consulta", response_model=RespostaDataJud)
def consultar_datajud(
    body: ConsultaDataJud,
    request: Request,
    context: CasesReadContext,
    settings: Annotated[DataJudSettings, Depends(get_datajud_settings)],
) -> RespostaDataJud:
    if (
        not settings.uso_autorizado
        or not settings.autorizacao_referencia.strip()
        or not settings.api_key
    ):
        raise _problem(request, 503, "datajud_not_authorized", "Integração ainda não autorizada.")
    alias = court_alias(body.numero_processo)
    if alias is None:
        raise _problem(
            request, 422, "datajud_unsupported_court", "Tribunal não suportado nesta consulta."
        )
    if not _limiter.allow((str(context.tenant_id), context.subject)):
        raise _problem(request, 429, "datajud_rate_limited", "Limite de consultas atingido.")
    try:
        return parse_results(
            fetch_datajud(settings, alias, body.numero_processo), body.numero_processo, alias
        )
    except DataJudUpstreamError as exc:
        raise _problem(
            request, 502, "datajud_upstream_error", "Não foi possível consultar o DataJud."
        ) from exc
