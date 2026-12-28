from dataclasses import FrozenInstanceError
from urllib.parse import urlsplit

import pytest

from dz23_api.diligencia_catalogo import (
    CATALOGO,
    CategoriaConector,
    Conector,
    EstadoConector,
    TipoConector,
    obter_conector,
)

IDS = {
    "datajud_cnj",
    "cnj_sgt",
    "querido_diario",
    "imprensa_nacional_dou",
    "portal_transparencia_cgu",
    "dados_gov_br",
    "conecta_gov_br",
    "camara_dados_abertos",
    "senado_dados_abertos",
    "lexml_br",
    "receita_cnpj_publico",
    "brasil_api",
    "viacep",
    "ibge_localidades",
    "escavador",
    "judit",
    "digesto_jusbrasil",
    "infosimples",
    "serpro_dataprev_conecta",
    "google_books",
    "open_library",
    "openalex",
    "crossref",
}


def test_catalogo_exato_e_sem_duplicatas():
    assert len(CATALOGO) == len(IDS) == 23
    assert {item.id for item in CATALOGO} == IDS
    assert {item.id for item in CATALOGO if item.tipo == TipoConector.COMERCIAL} == {
        "escavador",
        "judit",
        "digesto_jusbrasil",
        "infosimples",
        "serpro_dataprev_conecta",
    }


@pytest.mark.parametrize("item", CATALOGO, ids=lambda item: item.id)
def test_metadados_e_estado_inicial_seguros(item: Conector):
    url = urlsplit(item.documentacao_url)
    assert url.scheme == "https"
    assert url.hostname and not url.username and not url.password
    assert not url.query and not url.fragment
    assert item.nome and item.descricao
    assert item.estado_inicial != EstadoConector.ACTIVE
    assert obter_conector(item.id) is item
    if item.tipo == TipoConector.COMERCIAL:
        assert item.exige_acordo and item.exige_credencial
        assert item.estado_inicial == EstadoConector.NEEDS_AGREEMENT


def test_estados_e_busca_sem_ativacao_automatica():
    assert obter_conector("portal_transparencia_cgu").estado_inicial == EstadoConector.NEEDS_KEY
    assert obter_conector("viacep").estado_inicial == EstadoConector.NOT_CONFIGURED
    assert obter_conector("https://example.invalid") is None
    assert obter_conector("desconhecido") is None
    with pytest.raises(FrozenInstanceError):
        CATALOGO[0].nome = "alterado"


def test_categoria_bibliografica_e_estados_iniciais():
    categoria = CategoriaConector.LIVROS_DOUTRINA_ARTIGOS
    assert {item.id for item in CATALOGO if item.categoria == categoria} == {
        "google_books",
        "open_library",
        "openalex",
        "crossref",
    }
    assert obter_conector("google_books").estado_inicial == EstadoConector.NEEDS_KEY
    for identificador in ("open_library", "openalex", "crossref"):
        assert obter_conector(identificador).estado_inicial == EstadoConector.NOT_CONFIGURED
