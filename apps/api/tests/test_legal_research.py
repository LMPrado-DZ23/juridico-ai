from datetime import date
from typing import cast

import pytest
from pydantic import ValidationError

from dz23_api.legal_research import (
    AdapterTransport,
    CoverageDeclaration,
    LegalResearchResult,
    LicensedSource,
    LicenseStatus,
    ResearchAdapter,
    ResearchKind,
    ResearchRequest,
    ResearchSurface,
    SyntheticLicensedAdapter,
    research_with_adapter,
)


def _coverage(*, evidence_id: str = "evidence-law-1") -> CoverageDeclaration:
    return CoverageDeclaration(
        statement="Fixture sintética: legislação federal selecionada no recorte de teste.",
        included=("lei federal", "texto sintético"),
        not_covered=("legislação estadual", "vigência real não conferida"),
        evidence={
            "evidence_id": evidence_id,
            "basis": "amostra sintética versionada para o teste AP-43",
            "assessed_on": date(2026, 12, 30),
        },
    )


def _source(
    *, status: LicenseStatus = LicenseStatus.APPROVED, evidence_id: str = "evidence-law-1"
) -> LicensedSource:
    return LicensedSource(
        source_id="fixture-lei",
        name="Fonte sintética licenciada",
        kind=ResearchKind.LAW,
        stable_url="https://synthetic.invalid/fontes/lei",
        license={
            "status": status,
            "name": "Licença sintética de teste",
            "evidence_id": evidence_id,
            "terms_version": "fixture-v1",
        },
        coverage=_coverage(evidence_id=evidence_id),
    )


def _jurisprudence_source() -> LicensedSource:
    return LicensedSource(
        source_id="fixture-jurisprudencia",
        name="Fonte sintética de jurisprudência licenciada",
        kind=ResearchKind.JURISPRUDENCE,
        stable_url="https://synthetic.invalid/fontes/jurisprudencia",
        license={
            "status": LicenseStatus.APPROVED,
            "name": "Licença sintética de teste",
            "evidence_id": "evidence-juris-1",
            "terms_version": "fixture-v1",
        },
        coverage=CoverageDeclaration(
            statement="Fixture sintética: precedentes selecionados no recorte de teste.",
            included=("precedente sintético", "trecho sintético"),
            not_covered=("tribunais fora do recorte", "força vinculante não avaliada"),
            evidence={
                "evidence_id": "evidence-juris-1",
                "basis": "amostra sintética versionada para o teste AP-43",
                "assessed_on": date(2026, 12, 30),
            },
        ),
    )


def _result(*, link: str = "https://synthetic.invalid/fontes/lei/1") -> LegalResearchResult:
    return LegalResearchResult(
        result_id="result-1",
        source_id="fixture-lei",
        kind=ResearchKind.LAW,
        title="Dispositivo sintético sobre prazo",
        link=link,
        excerpt="Trecho sintético exibido para conferência humana.",
        publication_date=date(2026, 1, 10),
        coverage=_coverage(),
    )


def _request() -> ResearchRequest:
    return ResearchRequest(
        query="prazo",
        kind=ResearchKind.LAW,
        surface=ResearchSurface.EDITOR,
        tenant_id="tenant-sintetico",
        case_id="case-sintetico",
    )


def test_research_returns_required_evidence_and_explicit_coverage_limitations():
    adapter = SyntheticLicensedAdapter(_source(), (_result(),))

    response = research_with_adapter(_request(), adapter)

    assert response.results[0].link.startswith("https://")
    assert response.results[0].excerpt
    assert response.results[0].publication_date == date(2026, 1, 10)
    assert "Não cobre" in response.coverage_notice
    assert "legislação estadual" in response.coverage_notice


def test_research_supports_citation_conference_without_creating_a_new_surface():
    request = _request().model_copy(update={"surface": ResearchSurface.CITATION_CONFERENCE})
    response = research_with_adapter(request, SyntheticLicensedAdapter(_source(), (_result(),)))

    assert response.source_id == "fixture-lei"


def test_research_supports_synthetic_jurisprudence_in_both_product_surfaces():
    source = _jurisprudence_source()
    result = LegalResearchResult(
        result_id="juris-result-1",
        source_id=source.source_id,
        kind=ResearchKind.JURISPRUDENCE,
        title="Precedente sintético sobre prazo recursal",
        link="https://synthetic.invalid/fontes/jurisprudencia/1",
        excerpt="Trecho sintético sobre prazo recursal para conferência humana.",
        publication_date=date(2026, 3, 15),
        coverage=source.coverage,
    )
    adapter = SyntheticLicensedAdapter(source, (result,))

    for surface in ResearchSurface:
        request = ResearchRequest(
            query="prazo recursal",
            kind=ResearchKind.JURISPRUDENCE,
            surface=surface,
            tenant_id="tenant-sintetico",
            case_id="case-sintetico",
        )

        response = research_with_adapter(request, adapter)

        assert response.results[0].kind is ResearchKind.JURISPRUDENCE
        assert response.results[0].link == "https://synthetic.invalid/fontes/jurisprudencia/1"
        assert "força vinculante não avaliada" in response.coverage_notice


def test_research_respects_requested_publication_date_cutoff():
    earlier = _result()
    later = earlier.model_copy(
        update={"result_id": "result-2", "publication_date": date(2026, 6, 1)}
    )
    request = _request().model_copy(update={"as_of": date(2026, 3, 1)})

    response = research_with_adapter(request, SyntheticLicensedAdapter(_source(), (earlier, later)))

    assert [result.result_id for result in response.results] == ["result-1"]


def test_rejects_unlicensed_source_before_search():
    with pytest.raises(ValueError, match="licença aprovada"):
        SyntheticLicensedAdapter(
            _source(status=LicenseStatus.PENDING),
            (_result(),),
        )


def test_rejects_coverage_declared_without_evidence():
    with pytest.raises(ValidationError, match="evidence"):
        _coverage(evidence_id="")


@pytest.mark.parametrize(
    "field, value",
    [
        ("link", ""),
        ("excerpt", ""),
        ("publication_date", None),
    ],
)
def test_rejects_result_without_link_excerpt_or_date(field, value):
    payload = _result().model_dump()
    payload[field] = value

    with pytest.raises(ValidationError):
        LegalResearchResult.model_validate(payload)


def test_rejects_result_with_non_https_link():
    with pytest.raises(ValidationError, match="link HTTPS"):
        _result(link="http://example.invalid/result")


class _ExternalAttemptAdapter(ResearchAdapter):
    transport = AdapterTransport.EXTERNAL

    def __init__(self) -> None:
        self.called = False

    @property
    def source(self) -> LicensedSource:
        return _source()

    def search(self, request: ResearchRequest) -> tuple[LegalResearchResult, ...]:
        self.called = True
        raise AssertionError("a chamada externa nunca deveria ser executada")


def test_rejects_external_call_before_adapter_is_invoked():
    adapter = _ExternalAttemptAdapter()

    with pytest.raises(ValueError, match="chamada externa"):
        research_with_adapter(_request(), adapter)

    assert adapter.called is False


def test_rejects_result_from_another_source():
    result = _result().model_copy(update={"source_id": "outra-fonte"})

    with pytest.raises(ValueError, match="fora da fonte"):
        SyntheticLicensedAdapter(_source(), (result,))


def test_rejects_result_from_another_research_kind():
    result = _result().model_copy(update={"kind": ResearchKind.JURISPRUDENCE})

    with pytest.raises(ValueError, match="fora do tipo"):
        SyntheticLicensedAdapter(_source(), (result,))


def test_keeps_license_and_coverage_evidence_separate():
    source = _source(evidence_id="license-evidence")
    coverage = source.coverage.model_copy(
        update={
            "evidence": source.coverage.evidence.model_copy(
                update={"evidence_id": "different-coverage-evidence"}
            )
        }
    )
    source = source.model_copy(update={"coverage": coverage})

    adapter = SyntheticLicensedAdapter(source, (_result(),))

    assert adapter.source.license.evidence_id == "license-evidence"
    assert adapter.source.coverage.evidence.evidence_id == "different-coverage-evidence"


def test_research_is_bounded_by_max_results():
    second = _result().model_copy(update={"result_id": "result-2", "title": "Outro prazo"})
    request = _request().model_copy(update={"max_results": 1})

    response = research_with_adapter(
        request, SyntheticLicensedAdapter(_source(), (_result(), second))
    )

    assert len(response.results) == 1


def test_type_cast_documents_adapter_boundary_is_not_a_network_permission():
    # A typed boundary is still checked at runtime; a caller cannot bypass the
    # transport policy merely by casting an object at the call site.
    adapter = _ExternalAttemptAdapter()

    with pytest.raises(ValueError, match="chamada externa"):
        research_with_adapter(_request(), cast(ResearchAdapter, adapter))
