import json
from uuid import uuid4

import pytest

from dz23_api import windows_vault
from dz23_api.ai_credentials import AiProvider, CredentialKind, ModelCatalog, create_reference
from dz23_api.windows_vault import (
    UnavailableSecretVault,
    VaultOperationError,
    VaultUnavailableError,
    WindowsCredentialVault,
    create_secret_vault,
)


def _reference():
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
        },
        catalog=ModelCatalog(allowed={AiProvider.OPENAI: frozenset({"approved-model"})}),
    )


def test_safe_reference_never_serializes_secret():
    reference = _reference()
    safe = json.dumps(reference.safe_dict())

    assert "vault://company-1/user-1/credential-1" not in safe
    assert "api-key-that-must-not-appear" not in safe
    assert safe.count("7890") == 1


def test_factory_is_unavailable_and_fail_closed_off_windows(monkeypatch):
    monkeypatch.setattr(windows_vault.platform, "system", lambda: "Linux")
    vault = create_secret_vault()

    assert isinstance(vault, UnavailableSecretVault)
    for operation in (
        lambda: vault.put(_reference(), b"secret-not-stored"),
        lambda: vault.get(_reference()),
        lambda: vault.delete(_reference()),
    ):
        with pytest.raises(VaultUnavailableError) as error:
            operation()
        assert "secret-not-stored" not in str(error.value)


def test_windows_adapter_redacts_native_errors(monkeypatch):
    monkeypatch.setattr(windows_vault.platform, "system", lambda: "Windows")
    secret = b"secret-native-error-must-not-escape"

    class FailingApi:
        def write(self, target, value):
            raise RuntimeError(f"native failure target={target} secret={value!r}")

        def read(self, target):
            raise RuntimeError(f"native failure target={target} secret={secret!r}")

        def delete(self, target):
            raise RuntimeError(f"native failure target={target} secret={secret!r}")

    vault = WindowsCredentialVault(api=FailingApi())
    for operation in (
        lambda: vault.put(_reference(), secret),
        lambda: vault.get(_reference()),
        lambda: vault.delete(_reference()),
    ):
        with pytest.raises(VaultOperationError) as error:
            operation()
        assert secret.decode() not in str(error.value)


def test_windows_adapter_rejects_empty_secret_before_native_call(monkeypatch):
    monkeypatch.setattr(windows_vault.platform, "system", lambda: "Windows")

    class UnexpectedApi:
        def write(self, target, value):
            raise AssertionError("API nativa não deveria ser chamada")

    vault = WindowsCredentialVault(api=UnexpectedApi())
    with pytest.raises(VaultOperationError, match="segredo inválido"):
        vault.put(_reference(), b"")


def test_windows_adapter_rejects_oversized_secret_before_native_call(monkeypatch):
    monkeypatch.setattr(windows_vault.platform, "system", lambda: "Windows")

    class UnexpectedApi:
        def write(self, target, value):
            raise AssertionError("API nativa não deveria ser chamada")

    vault = WindowsCredentialVault(api=UnexpectedApi())
    oversized = b"x" * (windows_vault._MAX_CREDENTIAL_BLOB_SIZE + 1)

    with pytest.raises(VaultOperationError, match="limite do cofre"):
        vault.put(_reference(), oversized)


def test_windows_adapter_rejects_oversized_native_response(monkeypatch):
    monkeypatch.setattr(windows_vault.platform, "system", lambda: "Windows")

    class OversizedApi:
        def read(self, target):
            return b"x" * (windows_vault._MAX_CREDENTIAL_BLOB_SIZE + 1)

    vault = WindowsCredentialVault(api=OversizedApi())

    with pytest.raises(VaultOperationError, match="limite do cofre"):
        vault.get(_reference())
