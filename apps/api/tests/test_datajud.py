import json
from types import SimpleNamespace
from unittest.mock import MagicMock
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from dz23_api import datajud
from dz23_api.main import create_app
from dz23_api.tenant_context import get_tenant_context

NUMBER = "00000000000008090000"


def authorized_settings():
    return datajud.DataJudSettings(
        _env_file=None,
        api_key="synthetic-key",
        uso_autorizado=True,
        autorizacao_referencia="synthetic-test-authorization",
    )


@pytest.fixture
def app_client():
    app = create_app()
    app.dependency_overrides[get_tenant_context] = lambda: SimpleNamespace(
        tenant_id=UUID("00000000-0000-0000-0000-000000000001"), subject="synthetic-user"
    )
    app.dependency_overrides[datajud.get_datajud_settings] = authorized_settings
    with TestClient(app) as client:
        yield client


@pytest.mark.parametrize(
    ("number", "alias"),
    [
        ("00000000000008090000", "tjgo"),
        ("00000000000008070000", "tjdft"),
        ("00000000000008260000", "tjsp"),
        ("00000000000004010000", "trf1"),
        ("00000000000005240000", "trt24"),
        ("00000000000009990000", None),
    ],
)
def test_routes_only_known_courts(number, alias):
    assert datajud.court_alias(number) == alias


def test_normalizes_number_and_rejects_names_or_wrong_length():
    assert (
        datajud.ConsultaDataJud(numero_processo="0000000-00.0000.8.09.0000").numero_processo
        == NUMBER
    )
    for value in ("Nome de Pessoa", "123", NUMBER + "abc", "1" * 21):
        with pytest.raises(ValidationError):
            datajud.ConsultaDataJud(numero_processo=value)


def test_disabled_integration_never_contacts_upstream(app_client, monkeypatch):
    app_client.app.dependency_overrides[datajud.get_datajud_settings] = (
        lambda: datajud.DataJudSettings(_env_file=None, api_key="synthetic-key")
    )
    monkeypatch.setattr(datajud, "fetch_datajud", lambda *args: pytest.fail("unexpected request"))
    response = app_client.post("/api/v1/datajud/consulta", json={"numero_processo": NUMBER})
    assert response.status_code == 503
    assert response.json()["code"] == "datajud_not_authorized"


def test_returns_only_exact_number_and_selected_fields(app_client, monkeypatch):
    def upstream(settings, alias, number):
        assert alias == "tjgo"
        assert number == NUMBER
        return {
            "hits": {
                "hits": [
                    {"_source": {"numeroProcesso": "1" * 20, "partes": ["private"]}},
                    {
                        "_source": {
                            "numeroProcesso": NUMBER,
                            "classe": {"nome": "Classe sintética"},
                            "orgaoJulgador": {"nome": "Órgão sintético"},
                            "movimentos": [{"nome": "Movimento sintético", "dataHora": "20260101"}],
                            "partes": ["private"],
                        }
                    },
                ]
            }
        }

    monkeypatch.setattr(datajud, "fetch_datajud", upstream)
    response = app_client.post("/api/v1/datajud/consulta", json={"numero_processo": NUMBER})
    assert response.status_code == 200
    assert response.json() == {
        "resultados": [
            {
                "numero_processo": NUMBER,
                "tribunal": "TJGO",
                "classe": "Classe sintética",
                "orgao_julgador": "Órgão sintético",
                "data_ajuizamento": None,
                "movimentos": [{"nome": "Movimento sintético", "data_hora": "20260101"}],
            }
        ]
    }
    assert "private" not in response.text


def test_empty_invalid_and_upstream_failure_are_distinct(app_client, monkeypatch):
    monkeypatch.setattr(datajud, "fetch_datajud", lambda *args: {"hits": {"hits": []}})
    assert app_client.post("/api/v1/datajud/consulta", json={"numero_processo": NUMBER}).json() == {
        "resultados": []
    }
    assert (
        app_client.post("/api/v1/datajud/consulta", json={"numero_processo": "nome"}).status_code
        == 400
    )
    monkeypatch.setattr(datajud, "fetch_datajud", lambda *args: {"unexpected": "private"})
    response = app_client.post("/api/v1/datajud/consulta", json={"numero_processo": NUMBER})
    assert response.status_code == 502
    assert "private" not in response.text


def test_origin_is_fixed_and_key_is_not_in_repr():
    with pytest.raises(ValidationError):
        datajud.DataJudSettings(_env_file=None, api_url="https://example.org")
    assert "synthetic-key" not in repr(authorized_settings())


def test_local_rate_limit_is_scoped():
    limiter = datajud.LocalRateLimit()
    assert all(limiter.allow(("tenant-a", "user")) for _ in range(20))
    assert not limiter.allow(("tenant-a", "user"))
    assert limiter.allow(("tenant-b", "user"))


def test_outbound_request_uses_official_origin_and_server_key(monkeypatch):
    opener = MagicMock()
    opener.open.return_value.__enter__.return_value.read.return_value = b'{"hits":{"hits":[]}}'
    monkeypatch.setattr(datajud, "build_opener", lambda handler: opener)
    assert datajud.fetch_datajud(authorized_settings(), "tjgo", NUMBER) == {
        "hits": {"hits": []}
    }
    request = opener.open.call_args.args[0]
    assert request.full_url == "https://api-publica.datajud.cnj.jus.br/api_publica_tjgo/_search"
    assert request.get_method() == "POST"
    assert request.get_header("Authorization") == "APIKey synthetic-key"
    assert json.loads(request.data)["query"] == {"match": {"numeroProcesso": NUMBER}}
    assert opener.open.call_args.kwargs["timeout"] == 12


def test_untrusted_index_is_rejected_before_network(monkeypatch):
    monkeypatch.setattr(datajud, "build_opener", lambda *args: pytest.fail("unexpected request"))
    with pytest.raises(datajud.DataJudUpstreamError):
        datajud.fetch_datajud(authorized_settings(), "../../other", NUMBER)


def test_requires_authentication():
    with TestClient(create_app()) as client:
        response = client.post("/api/v1/datajud/consulta", json={"numero_processo": NUMBER})
    assert response.status_code in (401, 403)
