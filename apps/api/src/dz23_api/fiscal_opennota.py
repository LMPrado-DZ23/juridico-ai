"""Cliente interno OpenNota. Não possui operação de emissão."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
from collections.abc import Mapping
from dataclasses import dataclass
from http.client import HTTPException
from typing import Literal, Protocol
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field, SecretStr, ValidationError, field_validator

from dz23_api.fiscal_policy import FiscalPolicyError, FiscalTenantPolicy

_BASE = "https://api.opennota.com.br"
_MAX_RESPONSE = 1_048_576


class OpenNotaError(Exception):
    def __init__(self, code: str, retry_after: int | None = None):
        super().__init__(code)
        self.code = code
        self.retry_after = retry_after


class OpenNotaConfig(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    tenant_id: UUID
    company_document: str = Field(pattern=r"^[A-Z0-9]{12}[0-9]{2}$", repr=False)
    environment: Literal["HOMOLOGACAO", "PRODUCAO"]
    key_id: SecretStr
    secret: SecretStr
    timeout_seconds: int = Field(default=10, ge=1, le=60)

    @field_validator("key_id", "secret")
    @classmethod
    def validate_secret(cls, value: SecretStr) -> SecretStr:
        raw = value.get_secret_value()
        if not raw or any(not 33 <= ord(char) <= 126 for char in raw):
            raise ValueError("Credencial inválida")
        return value

    @classmethod
    def from_environment(cls, env: Mapping[str, str] | None = None) -> OpenNotaConfig | None:
        values = os.environ if env is None else env
        enabled = values.get("DZ23_OPENNOTA_ENABLED", "false").lower()
        if enabled == "false":
            return None
        if enabled != "true":
            raise OpenNotaError("configuracao_invalida")
        try:
            return cls(
                tenant_id=values["DZ23_OPENNOTA_TENANT_ID"],
                company_document=values["DZ23_OPENNOTA_COMPANY_DOCUMENT"],
                environment=values["DZ23_OPENNOTA_ENVIRONMENT"],
                key_id=values["DZ23_OPENNOTA_KEY_ID"],
                secret=values["DZ23_OPENNOTA_SECRET"],
                timeout_seconds=values.get("DZ23_OPENNOTA_TIMEOUT_SECONDS", "10"),
            )
        except (KeyError, ValueError, ValidationError):
            raise OpenNotaError("configuracao_invalida") from None


@dataclass(frozen=True, slots=True)
class HttpResult:
    status: int
    headers: Mapping[str, str]
    body: bytes


class Transport(Protocol):
    def __call__(
        self, method: str, url: str, headers: Mapping[str, str], body: bytes | None, timeout: int
    ) -> HttpResult: ...


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _http(
    method: str, url: str, headers: Mapping[str, str], body: bytes | None, timeout: int
) -> HttpResult:
    request = Request(url, data=body, headers=dict(headers), method=method)
    try:
        with build_opener(_NoRedirect()).open(request, timeout=timeout) as response:
            return HttpResult(
                response.status, dict(response.headers), response.read(_MAX_RESPONSE + 1)
            )
    except HTTPError as exc:
        return HttpResult(exc.code, dict(exc.headers or {}), b"")
    except (URLError, OSError, TimeoutError, HTTPException):
        raise OpenNotaError("indisponivel") from None


def signature(secret: str, timestamp: str, nonce: str, method: str, path: str, body: bytes) -> str:
    prefix = f"{timestamp}.{nonce}.{method}.{path}.".encode()
    return "sha256=" + hmac.new(secret.encode(), prefix + body, hashlib.sha256).hexdigest()


class _Emission(BaseModel):
    id: UUID
    ambiente: Literal["HOMOLOGACAO", "PRODUCAO"]
    emitenteCnpj: str
    status: str = Field(pattern=r"^[A-Z_]{1,48}$")


class _Envelope(BaseModel):
    emissao: _Emission


class OpenNotaAdapter:
    """Exige política persistida e identidade autorizada em toda chamada."""

    def __init__(
        self, config: OpenNotaConfig, policy: FiscalTenantPolicy, transport: Transport = _http
    ):
        self._config = config
        self._policy = policy
        self._transport = transport

    def _call(
        self, authorized_tenant_id: UUID, method: str, path: str, body: bytes | None = None
    ) -> bytes:
        try:
            self._policy.require(authorized_tenant_id, "opennota")
        except FiscalPolicyError:
            raise OpenNotaError("provedor_nao_autorizado") from None
        if authorized_tenant_id != self._config.tenant_id:
            raise OpenNotaError("tenant_nao_autorizado")
        timestamp, nonce = str(int(time.time())), str(uuid4())
        headers = {
            "Accept": "application/json",
            "X-OpenNota-Key": self._config.key_id.get_secret_value(),
            "X-OpenNota-Timestamp": timestamp,
            "X-OpenNota-Nonce": nonce,
            "X-OpenNota-Signature": signature(
                self._config.secret.get_secret_value(), timestamp, nonce, method, path, body or b""
            ),
        }
        if body is not None:
            headers["Content-Type"] = "application/json"
        result = self._transport(method, _BASE + path, headers, body, self._config.timeout_seconds)
        if result.status != 200:
            code = {
                401: "credencial_recusada",
                403: "acesso_recusado",
                404: "nao_encontrado",
                422: "validacao_recusada",
                429: "limite_requisicoes",
            }.get(result.status, "indisponivel")
            retry = next((v for k, v in result.headers.items() if k.lower() == "retry-after"), "")
            delay = int(retry) if retry.isascii() and retry.isdigit() and len(retry) <= 6 else None
            raise OpenNotaError(code, delay)
        if len(result.body) > _MAX_RESPONSE:
            raise OpenNotaError("resposta_invalida")
        return result.body

    def get_status(self, authorized_tenant_id: UUID, emission_id: UUID) -> _Emission:
        if not isinstance(emission_id, UUID) or not emission_id.int:
            raise OpenNotaError("documento_invalido")
        raw = self._call(authorized_tenant_id, "GET", f"/v1/emissoes/{emission_id}")
        try:
            emission = _Envelope.model_validate_json(raw).emissao
        except ValidationError:
            raise OpenNotaError("resposta_invalida") from None
        if (
            emission.id != emission_id
            or emission.emitenteCnpj != self._config.company_document
            or emission.ambiente != self._config.environment
        ):
            raise OpenNotaError("resposta_nao_corresponde")
        return emission

    def validate_nfse(self, authorized_tenant_id: UUID, request: Mapping[str, object]) -> int:
        """Pré-validação sem emissão. Retorna a contagem de avisos documentados."""
        if request.get("modelo") != "NFSE" or request.get("emitente") != {
            "cnpj": self._config.company_document
        }:
            raise OpenNotaError("pedido_invalido")
        try:
            body = json.dumps(
                dict(request), ensure_ascii=False, allow_nan=False, separators=(",", ":")
            ).encode()
        except (TypeError, ValueError):
            raise OpenNotaError("pedido_invalido") from None
        if len(body) > _MAX_RESPONSE:
            raise OpenNotaError("pedido_invalido")
        raw = self._call(authorized_tenant_id, "POST", "/v1/emissoes/validar", body)
        try:
            result = json.loads(raw)
            if not isinstance(result, dict) or not isinstance(result.get("avisos"), list):
                raise ValueError
            warnings = result["avisos"]
        except (ValueError, AttributeError, TypeError):
            raise OpenNotaError("resposta_invalida") from None
        return len(warnings)
