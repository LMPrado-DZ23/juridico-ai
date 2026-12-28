from unittest.mock import Mock

import pytest
from pydantic import SecretStr

from dz23_api.diligencia_apoio import (
    consultar_estados_ibge,
    consultar_municipios_ibge,
    consultar_sancoes_cgu,
)
from dz23_api.diligencia_http import (
    DiligenciaEntradaInvalida,
    DiligenciaIndisponivel,
    DiligenciaOrigem,
    DiligenciaRespostaInvalida,
)

SINTETICO = "AAAAAAAAAAAA00"


@pytest.mark.parametrize("cadastro", ["ceis", "cnep"])
def test_cgu_filtra_documento_e_envia_credencial_apenas_no_header(cadastro):
    cliente = Mock()
    cliente.get_json.return_value = [
        {
            "id": 1,
            "sancionado": {"codigoFormatado": SINTETICO},
            "tipoSancao": {"descricaoResumida": "Tipo sintético"},
            "orgaoSancionador": {"nome": "Órgão sintético"},
            "dataInicioSancao": "data sintética",
            "numeroProcesso": "referência sintética",
        }
    ]
    itens = consultar_sancoes_cgu(cliente, SINTETICO, SecretStr("token-sintetico"), cadastro, 2)
    assert itens[0].cadastro == cadastro
    assert itens[0].tipo == "Tipo sintético"
    assert itens[0].orgao == "Órgão sintético"
    cliente.get_json.assert_called_once_with(
        DiligenciaOrigem.CGU,
        f"/api-de-dados/{cadastro}",
        params={"codigoSancionado": SINTETICO, "pagina": 2},
        headers={"chave-api-dados": "token-sintetico"},
        cache=False,
    )


def test_cgu_sem_credencial_ou_entrada_valida_nao_consulta():
    cliente = Mock()
    with pytest.raises(DiligenciaIndisponivel):
        consultar_sancoes_cgu(cliente, SINTETICO, None, "ceis")
    for cnpj, cadastro, pagina in [
        ("inválido", "ceis", 1),
        (SINTETICO, "outro", 1),
        (SINTETICO, "ceis", 0),
    ]:
        with pytest.raises(DiligenciaEntradaInvalida):
            consultar_sancoes_cgu(cliente, cnpj, SecretStr("sintetico"), cadastro, pagina)
    cliente.get_json.assert_not_called()


def test_cgu_resposta_vazia_e_documento_divergente():
    cliente = Mock()
    cliente.get_json.return_value = []
    assert consultar_sancoes_cgu(cliente, SINTETICO, SecretStr("sintetico"), "ceis") == []
    cliente.get_json.return_value = [{"id": 1, "sancionado": {"codigoFormatado": "OUTRO"}}]
    with pytest.raises(DiligenciaRespostaInvalida):
        consultar_sancoes_cgu(cliente, SINTETICO, SecretStr("sintetico"), "ceis")


def test_ibge_estados_e_municipios():
    cliente = Mock()
    cliente.get_json.return_value = [{"id": 1, "nome": "Estado sintético", "sigla": "SP"}]
    assert consultar_estados_ibge(cliente)[0].sigla == "SP"
    cliente.get_json.assert_called_once_with(DiligenciaOrigem.IBGE, "/api/v1/localidades/estados")
    cliente.reset_mock()
    cliente.get_json.return_value = [{"id": 1234567, "nome": "Município sintético"}]
    assert consultar_municipios_ibge(cliente, "sp")[0].id == 1234567
    cliente.get_json.assert_called_once_with(
        DiligenciaOrigem.IBGE, "/api/v1/localidades/estados/SP/municipios"
    )


def test_ibge_rejeita_uf_e_resposta_invalidas():
    cliente = Mock()
    with pytest.raises(DiligenciaEntradaInvalida):
        consultar_municipios_ibge(cliente, "../SP")
    cliente.get_json.assert_not_called()
    cliente.get_json.return_value = {"erro": True}
    with pytest.raises(DiligenciaRespostaInvalida):
        consultar_estados_ibge(cliente)
    cliente.get_json.return_value = [{"id": True, "nome": "Inválido", "sigla": "SP"}]
    with pytest.raises(DiligenciaRespostaInvalida):
        consultar_estados_ibge(cliente)
