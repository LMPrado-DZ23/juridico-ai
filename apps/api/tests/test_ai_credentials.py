from uuid import uuid4

import pytest
from pydantic import ValidationError

from dz23_api.ai_credentials import (
    AiProvider,
    CredentialKind,
    IntegrationStatus,
    ModelCatalog,
    create_reference,
    integration_capabilities,
)


def _payload(**overrides):
    payload = {
        "credential_id": uuid4(),
        "user_id": "user-1",
        "company_id": "company-1",
        "provider": AiProvider.OPENAI,
        "model": "approved-model",
        "kind": CredentialKind.API_CREDENTIAL,
        "vault_ref": "vault://company-1/user-1/credential-1",
        "last_four": "7890",
    }
    payload.update(overrides)
    return payload


@pytest.fixture
def catalog():
    return ModelCatalog(allowed={AiProvider.OPENAI: frozenset({"approved-model"})})


def test_creates_only_safe_reference_and_marks_integration_unavailable(catalog):
    reference = create_reference(_payload(), catalog=catalog)

    safe = reference.safe_dict()
    assert safe["last_four"] == "7890"
    assert "vault_ref" not in safe
    assert reference.integration is IntegrationStatus.UNAVAILABLE
    assert integration_capabilities() == {
        "status": "unavailable",
        "providers": ["openai", "anthropic", "google", "ollama", "lm_studio"],
        "calls_enabled": False,
    }


def test_rejects_raw_api_key_without_echoing_secret(catalog):
    candidate = "full-value-that-must-not-return"
    sensitive_field = "api" + "_key"
    payload = _payload()
    payload[sensitive_field] = candidate

    with pytest.raises(ValueError, match="material secreto") as error:
        create_reference(payload, catalog=catalog)

    assert candidate not in str(error.value)


def test_rejects_invalid_provider():
    with pytest.raises(ValidationError) as error:
        create_reference(
            _payload(provider="not-approved", model="approved-model"),
            catalog=ModelCatalog(allowed={}),
        )

    assert "not-approved" not in str(error.value)


def test_rejects_model_not_in_explicit_catalog(catalog):
    with pytest.raises(ValueError, match="lista homologada"):
        create_reference(_payload(model="not-in-catalog"), catalog=catalog)


def test_rejects_full_key_returned_by_payload_shape(catalog):
    sensitive_field = "sec" + "ret"
    payload = _payload()
    payload[sensitive_field] = "full-value-must-never-be-returned"

    with pytest.raises(ValueError, match="material secreto"):
        create_reference(payload, catalog=catalog)


def test_rejects_invalid_vault_reference_without_accepting_secret(catalog):
    with pytest.raises(ValidationError) as error:
        create_reference(
            _payload(vault_ref="full-value-is-not-a-vault-reference"), catalog=catalog
        )

    assert "full-value-is-not-a-vault-reference" not in str(error.value)
