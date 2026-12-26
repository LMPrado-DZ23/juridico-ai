import json
from urllib.error import URLError
from uuid import uuid4

import pytest
from pydantic import ValidationError

from dz23_api.fiscal_contora import (
    ContoraConfig,
    ContoraDocumentBinding,
    ContoraError,
    FiscalContoraAdapter,
    HttpResult,
    NfseDraft,
    NfseService,
    NfseTaker,
    _http,
)
from dz23_api.fiscal_policy import FiscalTenantPolicy


def contora_adapter(config, transport, bindings=None):
    policy = FiscalTenantPolicy(tenant_id=config.tenant_id, provider="fiscal_contora")
    return FiscalContoraAdapter(config, policy, transport, bindings=bindings)


class StoredBindings:
    def __init__(self, binding):
        self.binding = binding

    def find_authorized(self, tenant_id, document_id):
        return self.binding


def stored_binding(config, document_id):
    return ContoraDocumentBinding(
        tenant_id=config.tenant_id,
        company_document=config.company_document,
        environment=config.environment,
        document_id=document_id,
    )


def test_transport_timeout_is_sanitized(monkeypatch):
    class FailingOpener:
        def open(self, *args, **kwargs):
            raise URLError("sensitive transport detail")

    monkeypatch.setattr("dz23_api.fiscal_contora.build_opener", lambda *args: FailingOpener())
    with pytest.raises(ContoraError) as error:
        _http("POST", "https://fiscal.contora.com.br/api/v1/nfse/drafts", {}, b"{}", 1)
    assert error.value.uncertain and str(error.value) == "indisponivel"


@pytest.fixture
def config():
    return ContoraConfig(
        tenant_id=uuid4(),
        company_document="12345678000199",
        environment="homologacao",
        token="synthetic-test-token",
        timeout_seconds=7,
    )


@pytest.fixture
def draft():
    return NfseDraft(
        service=NfseService(description="Serviço sintético", national_tax_code="010501"),
        taker=NfseTaker(name="Tomador sintético", document="12345678000199"),
        service_amount_cents=12345,
    )


def response(document_id, status="draft"):
    return HttpResult(
        200,
        {},
        json.dumps(
            {
                "ok": True,
                "data": {
                    "id": str(document_id),
                    "lifecycle": {
                        "status": status,
                        "processing_status": "completed",
                    },
                },
            }
        ).encode(),
    )


def test_config_is_disabled_by_default_and_rejects_partial_configuration():
    assert ContoraConfig.from_environment({}) is None
    with pytest.raises(ContoraError, match="configuracao_invalida"):
        ContoraConfig.from_environment({"DZ23_CONTORA_ENABLED": "true"})
    with pytest.raises(ContoraError, match="configuracao_invalida"):
        ContoraConfig.from_environment({"DZ23_CONTORA_ENABLED": "unexpected"})


def test_draft_and_status_use_bound_tenant_and_stable_idempotency(config, draft):
    document_id, key = uuid4(), uuid4()
    calls = []

    def transport(method, url, headers, body, timeout):
        calls.append((method, url, headers, body, timeout))
        result = response(document_id)
        return HttpResult(201 if method == "POST" else 200, result.headers, result.body)

    adapter = contora_adapter(
        config, transport, StoredBindings(stored_binding(config, document_id))
    )
    assert adapter.create_draft(config.tenant_id, draft, key).id == document_id
    assert adapter.create_draft(config.tenant_id, draft, key).id == document_id
    assert adapter.get_status(config.tenant_id, document_id).status == "draft"
    method, url, headers, body, timeout = calls[0]
    assert method == "POST" and url.endswith("/api/v1/nfse/drafts")
    assert headers["Idempotency-Key"] == str(key) == calls[1][2]["Idempotency-Key"]
    assert headers["X-Company-Document"] == config.company_document
    assert headers["Authorization"] == "Bearer synthetic-test-token"
    assert timeout == 7 and calls[0][3] == calls[1][3]
    payload = json.loads(body)
    assert payload["environment"] == "homologacao"
    assert payload["payload"]["amounts"]["service_amount"] == 123.45
    assert calls[2][0] == "GET" and calls[2][1].endswith(f"/{document_id}/status")
    assert "synthetic-test-token" not in repr(config)


def test_other_tenant_never_calls_transport(config, draft):
    def forbidden(*args):
        pytest.fail("Transporte não deveria ser chamado")

    adapter = contora_adapter(config, forbidden)
    with pytest.raises(ContoraError, match="tenant_nao_autorizado"):
        adapter.create_draft(uuid4(), draft, uuid4())
    with pytest.raises(ContoraError, match="tenant_nao_autorizado"):
        adapter.get_status(uuid4(), uuid4())


@pytest.mark.parametrize(
    ("status", "code", "uncertain"),
    [
        (200, "indisponivel", True),
        (202, "indisponivel", True),
        (302, "indisponivel", True),
        (400, "indisponivel", True),
        (401, "credencial_recusada", True),
        (402, "cota_ou_plano", True),
        (409, "conflito", True),
        (422, "validacao_recusada", True),
        (429, "limite_requisicoes", True),
        (503, "indisponivel", True),
    ],
)
def test_errors_are_sanitized(config, draft, status, code, uncertain):
    adapter = contora_adapter(
        config,
        lambda *args: HttpResult(status, {"Retry-After": "30"}, b"sensitive upstream detail"),
    )
    with pytest.raises(ContoraError) as error:
        adapter.create_draft(config.tenant_id, draft, uuid4())
    assert error.value.code == code and error.value.uncertain is uncertain
    assert error.value.retry_after == 30
    assert "sensitive" not in str(error.value)


def test_invalid_response_and_mismatched_status_are_rejected(config, draft):
    adapter = contora_adapter(config, lambda *args: HttpResult(201, {}, b"bad"))
    with pytest.raises(ContoraError, match="resposta_invalida") as error:
        adapter.create_draft(config.tenant_id, draft, uuid4())
    assert error.value.uncertain
    document_id = uuid4()
    adapter = contora_adapter(
        config,
        lambda *args: response(uuid4()),
        StoredBindings(stored_binding(config, document_id)),
    )
    with pytest.raises(ContoraError, match="resposta_invalida"):
        adapter.get_status(config.tenant_id, document_id)


def test_nested_models_are_frozen_and_forged_input_is_revalidated(config, draft):
    def forbidden(*args):
        pytest.fail("Rascunho inválido não pode chegar ao transporte")

    adapter = contora_adapter(config, forbidden)
    with pytest.raises(ValidationError):
        draft.service.description = "alterado"
    with pytest.raises(ValidationError):
        draft.taker.document = "inválido"
    with pytest.raises(ValidationError):
        draft.service = NfseService(description="outro")
    forged_service = draft.service.model_copy(update={"national_tax_code": "invalido"})
    forged_taker = NfseTaker.model_construct(name="teste", document="invalido")
    for forged in [
        draft.model_copy(update={"service": forged_service}),
        draft.model_copy(update={"taker": forged_taker}),
        draft.model_copy(update={"service_amount_cents": -1}),
        draft.model_copy(update={"service_amount_cents": True}),
    ]:
        with pytest.raises(ContoraError, match="rascunho_invalido") as error:
            adapter.create_draft(config.tenant_id, forged, uuid4())
        assert not error.value.uncertain


@pytest.mark.parametrize("mismatch", ["missing", "tenant", "company", "environment", "id"])
def test_status_requires_authorized_persisted_binding(config, mismatch):
    document_id = uuid4()
    binding = stored_binding(config, document_id)
    changes = {
        "tenant": {"tenant_id": uuid4()},
        "company": {"company_document": "99999999000199"},
        "environment": {"environment": "producao"},
        "id": {"document_id": uuid4()},
    }
    resolver = (
        None
        if mismatch == "missing"
        else StoredBindings(binding.model_copy(update=changes[mismatch]))
    )

    def forbidden(*args):
        pytest.fail("Consulta sem vínculo não pode chamar o provedor")

    adapter = contora_adapter(config, forbidden, resolver)
    with pytest.raises(ContoraError, match="vinculo_nao_autorizado"):
        adapter.get_status(config.tenant_id, document_id)


def test_binding_returned_by_store_is_revalidated(config):
    document_id = uuid4()
    forged = stored_binding(config, document_id).model_copy(update={"environment": "outro"})
    adapter = contora_adapter(
        config, lambda *args: pytest.fail("Transporte não autorizado"), StoredBindings(forged)
    )
    with pytest.raises(ContoraError, match="vinculo_nao_autorizado"):
        adapter.get_status(config.tenant_id, document_id)


def test_write_transport_error_cannot_be_misclassified(config, draft):
    def transport(*args):
        raise ContoraError("indisponivel")

    with pytest.raises(ContoraError) as error:
        contora_adapter(config, transport).create_draft(config.tenant_id, draft, uuid4())
    assert error.value.uncertain
