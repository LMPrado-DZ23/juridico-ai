from uuid import uuid4

import pytest

from dz23_api.ai_credentials import (
    AiProvider,
    CredentialKind,
    IntegrationStatus,
    ModelCatalog,
    create_reference,
)
from dz23_api.ai_gateway import (
    IntegrationUnavailableError,
    InvalidGatewayReferenceError,
    ModelGateway,
    ProviderCallError,
)


class MemoryVault:
    def __init__(self, secret: bytes = b"synthetic-provider-secret"):
        self.secret = secret
        self.get_calls = 0

    def get(self, reference):
        del reference
        self.get_calls += 1
        return self.secret

    def put(self, reference, secret):
        del reference, secret

    def delete(self, reference):
        del reference


class RecordingInvoker:
    def __init__(self, *, response="resposta sintética"):
        self.calls = []
        self.response = response

    def invoke(self, **kwargs):
        self.calls.append(kwargs)
        return self.response


def _reference(*, integration=IntegrationStatus.UNAVAILABLE):
    return create_reference(
        {
            "credential_id": uuid4(),
            "user_id": "user-1",
            "company_id": "company-1",
            "provider": AiProvider.OPENAI,
            "model": "approved-model",
            "kind": CredentialKind.API_CREDENTIAL,
            "vault_ref": "vault://company-1/user-1/credential-1",
            "last_four": "7890",
            "integration": integration,
        },
        catalog=ModelCatalog(allowed={AiProvider.OPENAI: frozenset({"approved-model"})}),
    )


@pytest.fixture
def catalog():
    return ModelCatalog(allowed={AiProvider.OPENAI: frozenset({"approved-model"})})


def test_indisponivel_nao_consulta_cofre_nem_chama_provedor(catalog):
    vault = MemoryVault()
    invoker = RecordingInvoker()
    gateway = ModelGateway(
        vault=vault,
        catalog=catalog,
        invoker=invoker,
        integration_enabled=False,
    )

    with pytest.raises(IntegrationUnavailableError, match="indisponível"):
        gateway.execute(_reference(), "pergunta sintética")

    assert vault.get_calls == 0
    assert invoker.calls == []


def test_gateway_habilitado_entrega_segredo_somente_ao_invocador_em_memoria(catalog):
    vault = MemoryVault()
    invoker = RecordingInvoker()
    gateway = ModelGateway(
        vault=vault,
        catalog=catalog,
        invoker=invoker,
        integration_enabled=True,
    )

    response = gateway.execute(
        _reference(integration=IntegrationStatus.ENABLED), "pergunta sintética"
    )

    assert response.content == "resposta sintética"
    assert "synthetic-provider-secret" not in response.content
    assert invoker.calls[0]["secret"] == b"synthetic-provider-secret"


def test_referencia_de_tipo_incorreto_e_recusada_antes_de_qualquer_chamada(catalog):
    vault = MemoryVault()
    invoker = RecordingInvoker()
    gateway = ModelGateway(vault=vault, catalog=catalog, invoker=invoker, integration_enabled=True)

    with pytest.raises(InvalidGatewayReferenceError, match="referência"):
        gateway.execute({"provider": "openai"}, "pergunta sintética")  # type: ignore[arg-type]

    assert vault.get_calls == 0
    assert invoker.calls == []


def test_provedor_nao_catalogado_e_recusado_sem_recuperar_segredo(catalog):
    vault = MemoryVault()
    invoker = RecordingInvoker()
    gateway = ModelGateway(vault=vault, catalog=catalog, invoker=invoker, integration_enabled=True)
    reference = _reference().model_copy(update={"model": "not-approved"})

    with pytest.raises(InvalidGatewayReferenceError, match="homologada"):
        gateway.execute(reference, "pergunta sintética")

    assert vault.get_calls == 0
    assert invoker.calls == []


def test_erro_do_provedor_nao_ecoa_o_segredo(catalog):
    secret = b"secret-that-must-not-escape"

    class LeakingInvoker:
        def invoke(self, **kwargs):
            del kwargs
            raise RuntimeError(secret.decode())

    gateway = ModelGateway(
        vault=MemoryVault(secret),
        catalog=catalog,
        invoker=LeakingInvoker(),
        integration_enabled=True,
    )

    with pytest.raises(ProviderCallError) as error:
        gateway.execute(_reference(integration=IntegrationStatus.ENABLED), "pergunta sintética")

    assert secret.decode() not in str(error.value)


def test_resposta_que_ecoaria_segredo_e_recusada(catalog):
    secret = b"secret-that-must-not-escape"
    invoker = RecordingInvoker(response=f"eco: {secret.decode()}")
    gateway = ModelGateway(
        vault=MemoryVault(secret),
        catalog=catalog,
        invoker=invoker,
        integration_enabled=True,
    )

    with pytest.raises(ProviderCallError, match="credencial"):
        gateway.execute(_reference(integration=IntegrationStatus.ENABLED), "pergunta sintética")
