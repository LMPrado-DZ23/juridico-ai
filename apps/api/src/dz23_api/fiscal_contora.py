"""Adaptador interno NFS-e. Não expõe rotas nem operações de emissão."""

from __future__ import annotations

import json
import os
from collections.abc import Mapping
from dataclasses import dataclass
from http.client import HTTPException
from typing import Literal, Protocol
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, SecretStr, ValidationError, field_validator

from dz23_api.fiscal_policy import FiscalPolicyError, FiscalTenantPolicy

_BASE = "https://fiscal.contora.com.br/api/v1"
_MAX_RESPONSE = 1_048_576


class ContoraError(Exception):
    """Erro sanitizado, sem corpo remoto, credencial ou dados fiscais."""

    def __init__(self, code: str, *, uncertain: bool = False, retry_after: int | None = None):
        super().__init__(code)
        self.code = code
        self.uncertain = uncertain
        self.retry_after = retry_after


class ContoraConfig(BaseModel):
    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True, frozen=True)

    tenant_id: UUID
    company_document: str = Field(pattern=r"^[A-Z0-9]{12}[0-9]{2}$", repr=False)
    environment: Literal["homologacao", "producao"]
    token: SecretStr
    timeout_seconds: int = Field(default=10, ge=1, le=60)

    @field_validator("token")
    @classmethod
    def validate_token(cls, value: SecretStr) -> SecretStr:
        token = value.get_secret_value()
        if not token or any(char.isspace() or ord(char) < 32 for char in token):
            raise ValueError("Token inválido")
        return value

    @classmethod
    def from_environment(cls, env: Mapping[str, str] | None = None) -> ContoraConfig | None:
        values = os.environ if env is None else env
        enabled = values.get("DZ23_CONTORA_ENABLED", "false").lower()
        if enabled == "false":
            return None
        if enabled != "true":
            raise ContoraError("configuracao_invalida")
        try:
            token = values["DZ23_CONTORA_TOKEN"]
            if not token or any(char.isspace() or ord(char) < 32 for char in token):
                raise ValueError
            return cls(
                tenant_id=values["DZ23_CONTORA_TENANT_ID"],
                company_document=values["DZ23_CONTORA_COMPANY_DOCUMENT"],
                environment=values["DZ23_CONTORA_ENVIRONMENT"],
                token=token,
                timeout_seconds=values.get("DZ23_CONTORA_TIMEOUT_SECONDS", "10"),
            )
        except (KeyError, ValueError, ValidationError):
            raise ContoraError("configuracao_invalida") from None


class _StrictModel(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        hide_input_in_errors=True,
        frozen=True,
        revalidate_instances="always",
        strict=True,
    )


class NfseService(_StrictModel):
    description: str = Field(min_length=1, max_length=2000)
    national_tax_code: str | None = Field(default=None, pattern=r"^[0-9]{6}$")
    municipal_tax_code: str | None = Field(default=None, pattern=r"^[0-9]{3}$")
    service_code: str | None = Field(default=None, max_length=20)
    cnae: str | None = Field(default=None, pattern=r"^[0-9]{7}$")
    iss_rate: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)
    iss_withheld: bool | None = None


class NfseTaker(_StrictModel):
    name: str = Field(min_length=1, max_length=255)
    document: str = Field(pattern=r"^(?:[0-9]{11}|[A-Z0-9]{12}[0-9]{2})$")


class NfseDraft(_StrictModel):
    service: NfseService
    taker: NfseTaker | None = None
    service_amount_cents: int = Field(gt=0, le=100_000_000_000, strict=True)

    def provider_payload(self, environment: str) -> dict:
        payload = {
            "service": self.service.model_dump(exclude_none=True),
            "amounts": {"service_amount": self.service_amount_cents / 100},
        }
        if self.taker is not None:
            payload["taker"] = self.taker.model_dump()
        return {"environment": environment, "payload": payload}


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
    opener = build_opener(_NoRedirect())
    try:
        with opener.open(request, timeout=timeout) as response:
            return HttpResult(
                response.status, dict(response.headers), response.read(_MAX_RESPONSE + 1)
            )
    except HTTPError as exc:
        # O corpo de erro pode conter dados fiscais ou credenciais refletidas.
        return HttpResult(exc.code, dict(exc.headers or {}), b"")
    except (URLError, OSError, TimeoutError, HTTPException):
        raise ContoraError("indisponivel", uncertain=method == "POST") from None


class _Lifecycle(BaseModel):
    status: str = Field(pattern=r"^[a-z_]{1,40}$")
    processing_status: str | None = Field(default=None, pattern=r"^[a-z_]{1,40}$")


class _Document(BaseModel):
    id: UUID
    lifecycle: _Lifecycle


class _Envelope(BaseModel):
    ok: Literal[True]
    data: _Document


class ContoraDocument(BaseModel):
    id: UUID
    status: str
    processing_status: str | None


class ContoraDocumentBinding(BaseModel):
    """Vínculo obtido de registro persistido e autorizado pelo servidor."""

    model_config = ConfigDict(extra="forbid", frozen=True, revalidate_instances="always")

    tenant_id: UUID
    company_document: str = Field(pattern=r"^[A-Z0-9]{12}[0-9]{2}$", repr=False)
    environment: Literal["homologacao", "producao"]
    document_id: UUID


class AuthorizedDocumentBindings(Protocol):
    def find_authorized(self, tenant_id: UUID, document_id: UUID) -> ContoraDocumentBinding | None:
        """Consulta armazenamento confiável após autorização do chamador."""
        ...


class FiscalContoraAdapter:
    """A configuração deve vir de um vínculo servidor entre tenant e emitente."""

    def __init__(
        self,
        config: ContoraConfig,
        policy: FiscalTenantPolicy,
        transport: Transport = _http,
        *,
        bindings: AuthorizedDocumentBindings | None = None,
    ):
        self._config = config
        self._policy = policy
        self._transport = transport
        self._bindings = bindings

    def _authorize(self, tenant_id: UUID) -> None:
        if tenant_id != self._config.tenant_id:
            raise ContoraError("tenant_nao_autorizado")
        try:
            self._policy.require(tenant_id, "fiscal_contora")
        except FiscalPolicyError:
            raise ContoraError("provedor_nao_autorizado") from None

    def _call(
        self,
        tenant_id: UUID,
        method: str,
        path: str,
        body: dict | None = None,
        idempotency_key: UUID | None = None,
    ) -> ContoraDocument:
        self._authorize(tenant_id)
        headers = {
            "Accept": "application/json",
            "Authorization": f"Bearer {self._config.token.get_secret_value()}",
            "X-Company-Document": self._config.company_document,
        }
        if body is not None:
            headers["Content-Type"] = "application/json"
        if idempotency_key is not None:
            headers["Idempotency-Key"] = str(idempotency_key)
        encoded = json.dumps(body, allow_nan=False).encode() if body is not None else None
        try:
            result = self._transport(
                method, _BASE + path, headers, encoded, self._config.timeout_seconds
            )
        except ContoraError as exc:
            if method == "POST" and not exc.uncertain:
                raise ContoraError(exc.code, uncertain=True, retry_after=exc.retry_after) from None
            raise
        if result.status != (201 if method == "POST" else 200):
            code = {
                401: "credencial_recusada",
                403: "acesso_recusado",
                404: "nao_encontrado",
                409: "conflito",
                422: "validacao_recusada",
                402: "cota_ou_plano",
                429: "limite_requisicoes",
            }.get(result.status, "indisponivel")
            retry = next((v for k, v in result.headers.items() if k.lower() == "retry-after"), "")
            delay = int(retry) if retry.isascii() and retry.isdigit() and len(retry) <= 6 else None
            raise ContoraError(code, uncertain=method == "POST", retry_after=delay)
        try:
            if len(result.body) > _MAX_RESPONSE:
                raise ValueError
            document = _Envelope.model_validate_json(result.body).data
        except (ValueError, ValidationError):
            raise ContoraError("resposta_invalida", uncertain=method == "POST") from None
        return ContoraDocument(
            id=document.id,
            status=document.lifecycle.status,
            processing_status=document.lifecycle.processing_status,
        )

    def create_draft(self, tenant_id: UUID, draft: NfseDraft, key: UUID) -> ContoraDocument:
        self._authorize(tenant_id)
        if not isinstance(key, UUID) or not key.int:
            raise ContoraError("chave_idempotencia_invalida")
        try:
            validated = NfseDraft.model_validate(draft)
        except ValidationError:
            raise ContoraError("rascunho_invalido") from None
        return self._call(
            tenant_id,
            "POST",
            "/nfse/drafts",
            validated.provider_payload(self._config.environment),
            key,
        )

    def get_status(self, tenant_id: UUID, document_id: UUID) -> ContoraDocument:
        self._authorize(tenant_id)
        if not isinstance(document_id, UUID) or not document_id.int:
            raise ContoraError("documento_invalido")
        if self._bindings is None:
            raise ContoraError("vinculo_nao_autorizado")
        binding = self._bindings.find_authorized(tenant_id, document_id)
        try:
            binding = ContoraDocumentBinding.model_validate(binding)
        except ValidationError:
            raise ContoraError("vinculo_nao_autorizado") from None
        if (
            binding.tenant_id != tenant_id
            or binding.document_id != document_id
            or binding.company_document != self._config.company_document
            or binding.environment != self._config.environment
        ):
            raise ContoraError("vinculo_nao_autorizado")
        result = self._call(tenant_id, "GET", f"/nfse/drafts/{document_id}/status")
        if result.id != document_id:
            raise ContoraError("resposta_invalida")
        return result
