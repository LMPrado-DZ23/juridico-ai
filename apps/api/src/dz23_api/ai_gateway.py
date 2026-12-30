"""Fronteira fail-closed para chamadas a modelos de IA.

Esta fatia não implementa provedores, SDKs, endpoints ou rede. O gateway usa
somente os contratos existentes de ``CredentialReference`` e ``SecretVault``;
um adaptador de infraestrutura posterior poderá implementar ``ModelInvoker``.
Até lá, a integração permanece explicitamente indisponível.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from pydantic import ValidationError

from .ai_credentials import AiProvider, CredentialReference, IntegrationStatus, ModelCatalog
from .windows_vault import SecretVault


class GatewayError(RuntimeError):
    """Erro redigido do gateway, sem material secreto."""


class IntegrationUnavailableError(GatewayError):
    """A integração não foi habilitada ou não tem adaptador disponível."""


class InvalidGatewayReferenceError(GatewayError):
    """A referência recebida não é válida ou não está catalogada."""


class ProviderCallError(GatewayError):
    """A chamada falhou sem repassar a mensagem do provedor."""


class ModelInvoker(Protocol):
    """Porta interna para um adaptador futuro, sem definir API de provedor."""

    def invoke(
        self,
        *,
        provider: AiProvider,
        model: str,
        secret: bytes,
        prompt: str,
    ) -> str:
        """Executa uma chamada usando o segredo apenas durante a execução."""


@dataclass(frozen=True, slots=True)
class GatewayResponse:
    """Resposta mínima do gateway, sem referência ou segredo do cofre."""

    provider: AiProvider
    model: str
    content: str


class ModelGateway:
    """Orquestra uma chamada somente quando todas as travas estão presentes.

    ``integration_enabled`` precisa ser ligado explicitamente por uma camada de
    configuração autorizada. A ausência do invocador ou do cofre falha fechada;
    não existe fallback para rede, arquivo, variável de ambiente ou outro
    provedor.
    """

    def __init__(
        self,
        *,
        vault: SecretVault,
        catalog: ModelCatalog,
        invoker: ModelInvoker | None = None,
        integration_enabled: bool = False,
    ) -> None:
        self._vault = vault
        self._catalog = catalog
        self._invoker = invoker
        self._integration_enabled = integration_enabled

    def execute(self, reference: CredentialReference, prompt: str) -> GatewayResponse:
        """Executa uma chamada com a credencial validada em memória.

        O segredo não entra no retorno nem em mensagens de erro. Exceções de
        cofre e de adaptador são redigidas antes de deixarem esta fronteira.
        """

        validated = self._validate_reference(reference)
        if (
            not self._integration_enabled
            or validated.integration is not IntegrationStatus.ENABLED
            or self._invoker is None
        ):
            raise IntegrationUnavailableError("integração de IA indisponível")

        secret: bytes | None = None
        try:
            try:
                secret = self._vault.get(validated)
            except Exception:
                raise GatewayError("não foi possível recuperar a credencial do cofre") from None

            if not isinstance(secret, bytes) or not secret:
                raise GatewayError("o cofre retornou uma credencial inválida")

            try:
                content = self._invoker.invoke(
                    provider=validated.provider,
                    model=validated.model,
                    secret=secret,
                    prompt=prompt,
                )
            except Exception:
                raise ProviderCallError("o provedor não respondeu à chamada") from None

            if not isinstance(content, str):
                raise ProviderCallError("a resposta do provedor é inválida")
            if _secret_is_visible(secret, content):
                raise ProviderCallError("a resposta foi recusada por conter a credencial")

            return GatewayResponse(
                provider=validated.provider,
                model=validated.model,
                content=content,
            )
        finally:
            # O gateway não persiste a referência recuperada. Bytes são
            # imutáveis em Python; a limpeza completa depende do adaptador do
            # cofre e do runtime, por isso não é apresentada como garantia.
            secret = None

    def _validate_reference(self, reference: CredentialReference) -> CredentialReference:
        if not isinstance(reference, CredentialReference):
            raise InvalidGatewayReferenceError(
                "a chamada exige uma referência de credencial validada"
            )

        try:
            validated = CredentialReference.model_validate(reference.model_dump())
        except (ValidationError, TypeError, ValueError):
            raise InvalidGatewayReferenceError("a referência de credencial é inválida") from None

        if not self._catalog.is_allowed(validated.provider, validated.model):
            raise InvalidGatewayReferenceError("provedor ou modelo não está na lista homologada")
        return validated


def _secret_is_visible(secret: bytes, content: str) -> bool:
    """Recusa a resposta quando ela ecoa diretamente o segredo recuperado."""

    try:
        decoded = secret.decode("utf-8")
    except UnicodeDecodeError:
        return False
    return bool(decoded) and decoded in content
