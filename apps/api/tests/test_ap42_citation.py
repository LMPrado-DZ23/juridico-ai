from dz23_api.ap42_citation import (
    CitationAccessScope,
    CitationRequest,
    CitationSource,
    CitationState,
    verify_citation,
)

TENANT_A = "tenant-a"
CASE_A = "case-a"
SCOPE_A = CitationAccessScope(tenant_id=TENANT_A, case_id=CASE_A)
URL = "https://www.exemplo.gov.br/ato/123"
IDENTIFIER = "ATO-123"
EXCERPT = "A decisão reconhece o fundamento apresentado."


def source_catalog(*, tenant_id: str = TENANT_A, case_id: str = CASE_A):
    source = CitationSource(
        source_url=URL,
        source_identifier=IDENTIFIER,
        publication_date="2026-01-15",
        excerpt=EXCERPT,
        tenant_id=tenant_id,
        case_id=case_id,
    )
    return {(URL, IDENTIFIER): source}


def request(**overrides) -> CitationRequest:
    values = {
        "citation_id": "cit-1",
        "tenant_id": TENANT_A,
        "case_id": CASE_A,
        "source_url": URL,
        "source_identifier": IDENTIFIER,
        "publication_date": "2026-01-15",
        "excerpt": EXCERPT,
    }
    values.update(overrides)
    return CitationRequest(**values)


def test_confirma_somente_fonte_oficial_data_e_trecho_coincidentes():
    result = verify_citation(request(), access_scope=SCOPE_A, sources=source_catalog())

    assert result.state is CitationState.CONFIRMADA
    assert result.confirmed is True
    assert result.source_identifier == IDENTIFIER
    assert result.publication_date == "2026-01-15"


def test_fonte_ausente_nunca_e_confirmada():
    result = verify_citation(
        request(source_url=None, source_identifier=None),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.FONTE_AUSENTE
    assert result.confirmed is False
    assert result.source_url is None


def test_data_invalida_produz_estado_deterministico():
    result = verify_citation(
        request(publication_date="15/01/2026"),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.DATA_INVALIDA
    assert result.confirmed is False


def test_trecho_divergente_nunca_e_confirmado():
    result = verify_citation(
        request(excerpt="A decisão tem texto diferente."),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.TRECHO_DIVERGENTE
    assert result.confirmed is False


def test_citacao_inexistente_nunca_e_confirmada():
    result = verify_citation(
        request(source_identifier="ATO-INEXISTENTE"),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.NAO_ENCONTRADA
    assert result.confirmed is False


def test_fonte_nao_oficial_nunca_e_confirmada():
    catalog = source_catalog()
    catalog[(URL, IDENTIFIER)] = CitationSource(
        source_url=URL,
        source_identifier=IDENTIFIER,
        publication_date="2026-01-15",
        excerpt=EXCERPT,
        tenant_id=TENANT_A,
        case_id=CASE_A,
        official=False,
    )

    result = verify_citation(request(), access_scope=SCOPE_A, sources=catalog)

    assert result.state is CitationState.FONTE_NAO_OFICIAL
    assert result.confirmed is False


def test_acesso_fora_do_escopo_da_requisicao_e_recusado():
    result = verify_citation(
        request(tenant_id="tenant-b"),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.FORA_DO_ESCOPO
    assert result.confirmed is False
    assert result.source_url is None


def test_fonte_existente_de_outro_caso_e_recusada_sem_vazar_conteudo():
    result = verify_citation(
        request(),
        access_scope=SCOPE_A,
        sources=source_catalog(case_id="case-b"),
    )

    assert result.state is CitationState.NAO_ENCONTRADA
    assert result.confirmed is False
    assert result.excerpt is None


def test_fonte_de_outro_tenant_nao_pode_ser_enumerada_por_estado_distinto():
    result = verify_citation(
        request(),
        access_scope=SCOPE_A,
        sources=source_catalog(tenant_id="tenant-b"),
    )

    assert result.state is CitationState.NAO_ENCONTRADA
    assert result.confirmed is False
    assert result.source_url is None


def test_data_da_fonte_divergente_nao_pode_confirmar():
    catalog = source_catalog()
    catalog[(URL, IDENTIFIER)] = CitationSource(
        source_url=URL,
        source_identifier=IDENTIFIER,
        publication_date="2026-01-16",
        excerpt=EXCERPT,
        tenant_id=TENANT_A,
        case_id=CASE_A,
    )

    result = verify_citation(request(), access_scope=SCOPE_A, sources=catalog)

    assert result.state is CitationState.DATA_DIVERGENTE
    assert result.confirmed is False


def test_url_insegura_e_fonte_nao_verificavel():
    result = verify_citation(
        request(source_url="http://www.exemplo.gov.br/ato/123"),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.NAO_VERIFICAVEL
    assert result.confirmed is False


def test_trecho_ausente_nao_pode_confirmar():
    result = verify_citation(
        request(excerpt=""),
        access_scope=SCOPE_A,
        sources=source_catalog(),
    )

    assert result.state is CitationState.TRECHO_AUSENTE
    assert result.confirmed is False
