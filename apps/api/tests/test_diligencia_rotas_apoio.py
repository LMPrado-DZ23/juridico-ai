from types import SimpleNamespace
from unittest.mock import ANY, Mock
from uuid import UUID

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from dz23_api import datajud, diligencia
from dz23_api.diligencia_http import DiligenciaIndisponivel, DiligenciaOrigem
from dz23_api.main import create_app
from dz23_api.tenant_context import get_tenant_context

BASE = "/api/diligencia"
CNPJ = "AAAAAAAAAAAA00"
TOKEN = "token-sintetico"


@pytest.fixture
def apoio(monkeypatch):
    app = create_app()
    app.dependency_overrides[get_tenant_context] = lambda: SimpleNamespace(
        tenant_id=UUID(int=1), subject="synthetic-user"
    )
    app.dependency_overrides[diligencia.get_diligencia_settings] = lambda: (
        diligencia.DiligenciaSettings(_env_file=None, transparencia_api_key=TOKEN)
    )
    cliente = Mock()
    cliente.get_json.side_effect = AssertionError("Consulta inesperada")
    monkeypatch.setattr(diligencia, "_CLIENT", cliente)
    monkeypatch.setattr(diligencia, "_LIMIT", datajud.LocalRateLimit())
    monkeypatch.setattr(diligencia, "_VERIFIED", {})
    with TestClient(app) as http:
        yield http, cliente


def test_rotas_exigem_autenticacao_e_permissao(apoio):
    http, cliente = apoio
    with TestClient(create_app()) as anonimo:
        assert anonimo.get(BASE + "/localidades").status_code in (401, 403)
        assert anonimo.post(BASE, json={"modo": "cnpj", "valor": CNPJ}).status_code in (401, 403)

    def negar():
        raise HTTPException(status_code=403)

    http.app.dependency_overrides[get_tenant_context] = negar
    assert http.get(BASE + "/localidades").status_code == 403
    assert http.post(BASE, json={"modo": "cnpj", "valor": CNPJ}).status_code == 403
    cliente.get_json.assert_not_called()


@pytest.mark.parametrize("uf", ["../SP", "XX", "", "SP/municipios"])
def test_localidades_uf_invalida_sem_consulta(apoio, uf):
    http, cliente = apoio
    assert http.get(BASE + "/localidades", params={"uf": uf}).status_code == 422
    cliente.get_json.assert_not_called()


def test_localidades_retorna_apenas_campos_selecionados(apoio):
    http, cliente = apoio
    cliente.get_json.side_effect = None
    cliente.get_json.return_value = [
        {"id": 1, "nome": "Estado sintético", "sigla": "SP", "extra": TOKEN}
    ]
    response = http.get(BASE + "/localidades")
    assert response.status_code == 200
    assert response.json()["dados"] == [{"id": 1, "nome": "Estado sintético", "sigla": "SP"}]
    assert TOKEN not in response.text
    cliente.get_json.assert_called_once_with(
        DiligenciaOrigem.IBGE, "/api/v1/localidades/estados", prazo_final=ANY, orcamento=ANY
    )
    cliente.get_json.return_value = [{"id": 1234567, "nome": "Município sintético"}]
    response = http.get(BASE + "/localidades", params={"uf": "sp"})
    assert response.status_code == 200
    cliente.get_json.assert_called_with(
        DiligenciaOrigem.IBGE,
        "/api/v1/localidades/estados/SP/municipios",
        prazo_final=ANY,
        orcamento=ANY,
    )


def test_cnpj_cgu_invalido_e_sem_chave(apoio):
    http, cliente = apoio
    http.app.dependency_overrides[diligencia.get_diligencia_settings] = lambda: (
        diligencia.DiligenciaSettings(_env_file=None, transparencia_api_key=None)
    )
    body = {"modo": "cnpj", "valor": "invalido", "conectores": ["portal_transparencia_cgu"]}
    assert http.post(BASE, json=body).status_code == 422
    body["valor"] = CNPJ
    response = http.post(BASE, json=body)
    assert response.status_code == 200
    assert response.json()["fontes"][0]["estado"] == "REQUER_CHAVE"
    cliente.get_json.assert_not_called()


def test_cgu_sanitiza_resposta_e_falha_sem_expor_erro(apoio):
    http, cliente = apoio
    cliente.get_json.side_effect = None
    cliente.get_json.return_value = [
        {
            "id": 1,
            "sancionado": {"codigoFormatado": CNPJ},
            "tipoSancao": {"descricaoResumida": "Tipo sintético"},
            "extra": TOKEN,
        }
    ]
    body = {"modo": "cnpj", "valor": CNPJ, "conectores": ["portal_transparencia_cgu"]}
    response = http.post(BASE, json=body)
    assert response.status_code == 200
    assert response.json()["fontes"][0]["estado"] == "OK"
    assert TOKEN not in response.text
    assert cliente.get_json.call_count == 2
    assert all(call.kwargs["cache"] is False for call in cliente.get_json.call_args_list)
    cliente.get_json.side_effect = DiligenciaIndisponivel(TOKEN)
    response = http.post(BASE, json=body)
    assert response.json()["fontes"][0]["estado"] == "INDISPONIVEL"
    assert TOKEN not in response.text
    response = http.get(BASE + "/localidades")
    assert response.status_code == 503
    assert TOKEN not in response.text
