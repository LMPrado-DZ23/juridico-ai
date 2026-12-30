from __future__ import annotations

import pytest

from dz23_api.ap53_strategy import (
    Angle,
    AngleView,
    CitationState,
    ContraryPrecedent,
    EvidenceState,
    GroundState,
    LegalGround,
    LegalRequest,
    PrecedentDisposition,
    Requirement,
    StrategyContractError,
    StrengthLevel,
    assess_strength,
    build_request,
    reduce_ground_state,
)


def _view(angle: Angle = Angle.ADVOGADO_CLIENTE) -> AngleView:
    label = "Visão do juiz (simulada)" if angle is Angle.JUIZ_SIMULADO else "Visão sintética"
    return AngleView(angle, label, ("Ponto sintético",), ("fls. 1",))


def _request(*, grounds: tuple[LegalGround, ...] | None = None) -> LegalRequest:
    return build_request(
        request_id="pedido-sintetico-1",
        title="Restituição do valor sintético",
        kind="principal",
        evidence_ids=("prova-1",),
        citation_ids=("citacao-1",),
        grounds=grounds or (LegalGround("fundamento-1", GroundState.CONFIRMADA),),
        angle_views=(_view(), _view(Angle.JUIZ_SIMULADO)),
    )


def _requirements(*states: EvidenceState) -> tuple[Requirement, ...]:
    return (Requirement("requisito-1", True, states),)


def test_simulated_angle_requires_explicit_simulated_label():
    with pytest.raises(StrategyContractError, match="visao_simulada_sem_rotulo"):
        AngleView(Angle.JUIZ_SIMULADO, "Visão do juiz", ("Ponto",), ("fls. 1",))


def test_simulated_angle_accepts_explicit_label_and_sources_are_synthetic_text():
    view = _view(Angle.JUIZ_SIMULADO)
    assert "simulada" in view.label
    assert view.sources == ("fls. 1",)


@pytest.mark.parametrize(
    ("evidence_ids", "citation_ids", "message"),
    [
        ((), ("citacao-1",), "pedido_sem_prova"),
        (("prova-1",), (), "pedido_sem_citacao"),
    ],
)
def test_request_without_proof_or_citation_is_rejected(evidence_ids, citation_ids, message):
    with pytest.raises(StrategyContractError, match=message):
        build_request(
            request_id="pedido-sintetico-1",
            title="Pedido sem suporte",
            kind="principal",
            evidence_ids=evidence_ids,
            citation_ids=citation_ids,
            grounds=(LegalGround("fundamento-1", GroundState.CONFIRMADA),),
            angle_views=(_view(),),
        )


def test_unverified_citation_is_not_evaluable():
    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.DOCUMENTADO),
        citations=(CitationState.NAO_VERIFICADA,),
        contrary_precedents=(),
        contrary_search_registered=True,
    )
    assert result.level is StrengthLevel.NAO_AVALIAVEL
    assert result.missing == ()


def test_missing_essential_proof_is_weak():
    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.AUSENTE),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(),
        contrary_search_registered=True,
    )
    assert result.level is StrengthLevel.FRACA
    assert result.missing == ("requisito-1",)


def test_provisional_or_contradictory_support_is_medium():
    result = assess_strength(
        _request(grounds=(LegalGround("fundamento-1", GroundState.SUBSTITUIVEL),)),
        requirements=_requirements(EvidenceState.INFERIDO),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(),
        contrary_search_registered=True,
    )
    assert result.level is StrengthLevel.MEDIA


def test_applicable_contrary_precedent_is_weak_before_other_rules():
    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.DOCUMENTADO),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(ContraryPrecedent("precedente-1"),),
        contrary_search_registered=True,
    )
    assert result.level is StrengthLevel.FRACA


def test_distinguished_precedent_is_medium_and_requires_human_confirmation():
    precedent = ContraryPrecedent(
        "precedente-1", PrecedentDisposition.DISTINGUIDO, attorney_verified=True
    )
    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.DOCUMENTADO),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(precedent,),
        contrary_search_registered=True,
    )
    assert result.level is StrengthLevel.MEDIA


def test_strong_requires_registered_contrary_search():
    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.DOCUMENTADO),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(),
        contrary_search_registered=False,
    )
    assert result.level is StrengthLevel.MEDIA

    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.DOCUMENTADO),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(),
        contrary_search_registered=True,
    )
    assert result.level is StrengthLevel.FORTE


def test_alternative_ground_uses_best_and_required_ground_uses_worst():
    grounds = (
        LegalGround("necessario", GroundState.CONFIRMADA),
        LegalGround("alternativa-a", GroundState.SUBSTITUIVEL, "grupo-1"),
        LegalGround("alternativa-b", GroundState.CONFIRMADA, "grupo-1"),
    )
    assert reduce_ground_state(grounds) is GroundState.CONFIRMADA

    necessary_contradiction = grounds + (
        LegalGround("necessario-contraditorio", GroundState.SUBSTITUIVEL),
    )
    assert reduce_ground_state(necessary_contradiction) is GroundState.SUBSTITUIVEL


def test_empty_requirement_evidence_is_rejected():
    with pytest.raises(StrategyContractError, match="estado_de_prova_obrigatorio"):
        Requirement("requisito-1", True, ())


@pytest.mark.parametrize(
    ("state", "expected"),
    [
        (EvidenceState.DOCUMENTADO, StrengthLevel.FORTE),
        (EvidenceState.INFERIDO, StrengthLevel.MEDIA),
        (EvidenceState.CONTRADITORIO, StrengthLevel.MEDIA),
        (EvidenceState.ALEGADO, StrengthLevel.FRACA),
        (EvidenceState.AUSENTE, StrengthLevel.FRACA),
    ],
)
def test_strength_rule_covers_each_synthetic_evidence_state(state, expected):
    result = assess_strength(
        _request(),
        requirements=_requirements(state),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(),
        contrary_search_registered=True,
    )
    assert result.level is expected


def test_strength_has_no_percentage_or_chance_field():
    result = assess_strength(
        _request(),
        requirements=_requirements(EvidenceState.DOCUMENTADO),
        citations=(CitationState.CONFIRMADA,),
        contrary_precedents=(),
        contrary_search_registered=True,
    )
    assert not hasattr(result, "percentage")
    assert not hasattr(result, "chance")
