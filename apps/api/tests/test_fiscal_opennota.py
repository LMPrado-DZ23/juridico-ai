import json
from urllib.error import URLError
from uuid import uuid4

import pytest

from dz23_api.fiscal_contora import ContoraConfig, ContoraError, FiscalContoraAdapter
from dz23_api.fiscal_opennota import (
    HttpResult,
    OpenNotaAdapter,
    OpenNotaConfig,
    OpenNotaError,
    _http,
    signature,
)
from dz23_api.fiscal_policy import FiscalTenantPolicy


@pytest.fixture
def config():
    return OpenNotaConfig(
        tenant_id=uuid4(),
        company_document="12345678000199",
        environment="HOMOLOGACAO",
        key_id="synthetic-key",
        secret="synthetic-secret",
    )


def policy(config, provider="opennota"):
    return FiscalTenantPolicy(tenant_id=config.tenant_id, provider=provider)


def test_signature_matches_official_vector():
    assert (
        signature(
            "0123456789abcdef0123456789abcdef",
            "1788200000",
            "11111111-1111-4111-8111-111111111111",
            "GET",
            "/v1/ping",
            b"",
        )
        == "sha256=b8eac8d2bd190ea28ef83881ede730d94a29eb5605d072a9c183de6a9aa649ed"
    )


def test_configuration_disabled_and_invalid():
    assert OpenNotaConfig.from_environment({}) is None
    for env in [{"DZ23_OPENNOTA_ENABLED": "true"}, {"DZ23_OPENNOTA_ENABLED": "yes"}]:
        with pytest.raises(OpenNotaError, match="configuracao_invalida"):
            OpenNotaConfig.from_environment(env)


def test_tenant_and_selection_block_calls(config):
    def forbidden(*args):
        pytest.fail("Transporte não autorizado")

    for selected, tenant in [
        (policy(config, None), config.tenant_id),
        (policy(config, "open_notas_br"), config.tenant_id),
        (policy(config, "fiscal_contora"), config.tenant_id),
        (policy(config), uuid4()),
    ]:
        adapter = OpenNotaAdapter(config, selected, forbidden)
        with pytest.raises(OpenNotaError, match="nao_autorizado"):
            adapter.get_status(tenant, uuid4())


def test_validation_signs_exact_bytes_and_uses_fresh_nonce(config):
    calls = []

    def transport(method, url, headers, body, timeout):
        calls.append((method, url, headers, body))
        return HttpResult(200, {}, b'{"avisos":[{}]}')

    adapter = OpenNotaAdapter(config, policy(config), transport)
    request = {
        "modelo": "NFSE",
        "emitente": {"cnpj": config.company_document},
        "destinatario": {"codigoExterno": "teste"},
    }
    assert adapter.validate_nfse(config.tenant_id, request) == 1
    assert adapter.validate_nfse(config.tenant_id, request) == 1
    method, url, headers, body = calls[0]
    assert method == "POST" and url == "https://api.opennota.com.br/v1/emissoes/validar"
    assert headers["X-OpenNota-Signature"] == signature(
        "synthetic-secret",
        headers["X-OpenNota-Timestamp"],
        headers["X-OpenNota-Nonce"],
        method,
        "/v1/emissoes/validar",
        body,
    )
    assert calls[1][2]["X-OpenNota-Nonce"] != headers["X-OpenNota-Nonce"]
    assert "synthetic-secret" not in repr(config)
    with pytest.raises(OpenNotaError, match="pedido_invalido"):
        adapter.validate_nfse(config.tenant_id, {**request, "emitente": {"cnpj": "outro"}})


def test_status_checks_document_company_and_environment(config):
    document = uuid4()
    data = {
        "id": str(document),
        "ambiente": "HOMOLOGACAO",
        "emitenteCnpj": config.company_document,
        "status": "AUTORIZADA",
    }

    def transport(*args):
        return HttpResult(200, {}, json.dumps({"emissao": data}).encode())

    adapter = OpenNotaAdapter(config, policy(config), transport)
    assert adapter.get_status(config.tenant_id, document).status == "AUTORIZADA"
    for field, value in [
        ("id", str(uuid4())),
        ("ambiente", "PRODUCAO"),
        ("emitenteCnpj", "outro"),
    ]:
        original = data[field]
        data[field] = value
        with pytest.raises(OpenNotaError, match="resposta_nao_corresponde"):
            adapter.get_status(config.tenant_id, document)
        data[field] = original


@pytest.mark.parametrize(
    ("status", "code"),
    [(401, "credencial_recusada"), (429, "limite_requisicoes"), (503, "indisponivel")],
)
def test_errors_sanitized_without_retry(config, status, code):
    calls = []

    def transport(*args):
        calls.append(args)
        return HttpResult(status, {"Retry-After": "12"}, b"sensitive")

    adapter = OpenNotaAdapter(config, policy(config), transport)
    with pytest.raises(OpenNotaError, match=code) as error:
        adapter.get_status(config.tenant_id, uuid4())
    assert len(calls) == 1 and error.value.retry_after == 12
    assert "sensitive" not in str(error.value)


def test_invalid_response_and_transport_failure(config, monkeypatch):
    adapter = OpenNotaAdapter(config, policy(config), lambda *args: HttpResult(200, {}, b"bad"))
    with pytest.raises(OpenNotaError, match="resposta_invalida"):
        adapter.get_status(config.tenant_id, uuid4())

    class FailingOpener:
        def open(self, *args, **kwargs):
            raise URLError("sensitive")

    monkeypatch.setattr("dz23_api.fiscal_opennota.build_opener", lambda *args: FailingOpener())
    with pytest.raises(OpenNotaError, match="indisponivel"):
        _http("GET", "https://api.opennota.com.br/v1/ping", {}, None, 1)


def test_contora_cannot_run_when_another_provider_selected():
    tenant = uuid4()
    config = ContoraConfig(
        tenant_id=tenant,
        company_document="12345678000199",
        environment="homologacao",
        token="synthetic",
    )
    adapter = FiscalContoraAdapter(
        config,
        FiscalTenantPolicy(tenant_id=tenant, provider="open_notas_br"),
        lambda *args: pytest.fail("Sem fallback"),
    )
    with pytest.raises(ContoraError, match="provedor_nao_autorizado"):
        adapter.get_status(tenant, uuid4())
