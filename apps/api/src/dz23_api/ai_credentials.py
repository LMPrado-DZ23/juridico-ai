"""Referências seguras para credenciais e modelos de IA.

Esta camada é deliberadamente apenas de domínio. Ela não lê segredo, não chama
provedor, não conhece SDK/endpoint e não oferece persistência. A integração real
deve receber uma implementação de cofre autorizada em uma fatia posterior.
"""

from __future__ import annotations

from collections.abc import Mapping
from enum import StrEnum
from re import fullmatch
from types import MappingProxyType
from typing import Final
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class AiProvider(StrEnum):
    """Provedores previstos pelo plano; não implica que estejam habilitados."""

    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GOOGLE = "google"
    OLLAMA = "ollama"
    LM_STUDIO = "lm_studio"


class CredentialKind(StrEnum):
    API_CREDENTIAL = "api_key"
    LOCAL_MODEL = "local_model"


class IntegrationStatus(StrEnum):
    UNAVAILABLE = "unavailable"
    ENABLED = "enabled"


_VAULT_REFERENCE = r"vault://[A-Za-z0-9][A-Za-z0-9._/-]{1,255}"
_MODEL_IDENTIFIER = r"[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}"
_LAST_FOUR = r"[^\s]{4}"
_SENSITIVE_FIELDS: Final = frozenset(
    {
        "api_key",
        "apikey",
        "secret",
        "token",
        "password",
        "private_key",
        "credential",
    }
)


class CredentialReference(BaseModel):
    """Metadados mínimos que podem ser devolvidos sem revelar a credencial."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    credential_id: UUID
    user_id: str = Field(min_length=1, max_length=128)
    company_id: str = Field(min_length=1, max_length=128)
    provider: AiProvider
    model: str = Field(min_length=1, max_length=128)
    kind: CredentialKind
    vault_ref: str = Field(min_length=10, max_length=264, repr=False)
    last_four: str = Field(min_length=4, max_length=4)
    integration: IntegrationStatus = IntegrationStatus.UNAVAILABLE

    @field_validator("user_id", "company_id", mode="before")
    @classmethod
    def _reject_control_characters(cls, value: object) -> object:
        if not isinstance(value, str) or any(ord(char) < 0x20 for char in value):
            raise ValueError("identificador inválido")
        return value.strip()

    @field_validator("model")
    @classmethod
    def _validate_model_identifier(cls, value: str) -> str:
        if fullmatch(_MODEL_IDENTIFIER, value) is None:
            raise ValueError("identificador de modelo inválido")
        return value

    @field_validator("vault_ref")
    @classmethod
    def _validate_vault_reference(cls, value: str) -> str:
        if fullmatch(_VAULT_REFERENCE, value) is None:
            raise ValueError("referência de cofre inválida")
        return value

    @field_validator("last_four")
    @classmethod
    def _validate_last_four(cls, value: str) -> str:
        if fullmatch(_LAST_FOUR, value) is None:
            raise ValueError("os quatro últimos caracteres são obrigatórios")
        return value

    def safe_dict(self) -> dict[str, object]:
        """Representação para resposta/log, sem material secreto."""

        return {
            "credential_id": str(self.credential_id),
            "user_id": self.user_id,
            "company_id": self.company_id,
            "provider": self.provider.value,
            "model": self.model,
            "kind": self.kind.value,
            "last_four": self.last_four,
            "integration": self.integration.value,
        }


class ModelCatalog(BaseModel):
    """Lista explícita de modelos homologados, fornecida pela configuração assinada."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    allowed: Mapping[AiProvider, frozenset[str]] = Field(default_factory=dict)

    def is_allowed(self, provider: AiProvider, model: str) -> bool:
        return model in self.allowed.get(provider, frozenset())


EMPTY_MODEL_CATALOG: Final = ModelCatalog(allowed=MappingProxyType({}))


def create_reference(
    payload: Mapping[str, object], *, catalog: ModelCatalog = EMPTY_MODEL_CATALOG
) -> CredentialReference:
    """Valida uma referência sem aceitar material secreto.

    O chamador recebe apenas um identificador de cofre opaco e os quatro últimos
    caracteres. Chaves, tokens e senhas não entram neste contrato nem são
    armazenados por esta função.
    """

    forbidden = _SENSITIVE_FIELDS.intersection(payload)
    if forbidden:
        # Não inclua nomes/valores recebidos na exceção: ela pode ser registrada
        # por uma camada HTTP ou de observabilidade.
        raise ValueError("material secreto não é aceito neste contrato")

    reference = CredentialReference.model_validate(payload)
    if not catalog.is_allowed(reference.provider, reference.model):
        raise ValueError("provedor ou modelo não está na lista homologada")
    return reference


def integration_capabilities() -> dict[str, object]:
    """Expõe honestamente que a integração real ainda não está disponível."""

    return {
        "status": IntegrationStatus.UNAVAILABLE.value,
        "providers": [provider.value for provider in AiProvider],
        "calls_enabled": False,
    }
