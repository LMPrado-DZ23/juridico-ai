from uuid import uuid4

import pytest
from pydantic import ValidationError

from dz23_api.ap40_facts import (
    Allegation,
    EvidenceMatrix,
    EvidenceState,
    Fact,
    PageReference,
    Proof,
)


def _page(tenant_id, case_id, *, page_number=4):
    return PageReference(
        tenant_id=tenant_id,
        case_id=case_id,
        document_version_id="doc-versao-sintetica-01",
        page_number=page_number,
        start_offset=10,
        end_offset=30,
    )


def _matrix():
    tenant_id, case_id = uuid4(), uuid4()
    return EvidenceMatrix(tenant_id=tenant_id, case_id=case_id), tenant_id, case_id


def test_confirmed_fact_requires_page_source():
    tenant_id, case_id = uuid4(), uuid4()
    with pytest.raises(ValidationError, match="source"):
        Fact(
            tenant_id=tenant_id,
            case_id=case_id,
            statement="A parte pagou o valor indicado.",
            state=EvidenceState.DOCUMENTADO,
        )


def test_fact_with_page_can_be_confirmed_and_keeps_human_review_record():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="O contrato foi assinado na data indicada.",
        source=_page(tenant_id, case_id),
    )
    matrix.add_fact(fact)
    confirmed = matrix.confirm_fact(
        fact_id=fact.id, reviewer_id="advogado-sintetico", human_reviewed=True
    )
    assert confirmed.state is EvidenceState.DOCUMENTADO
    assert confirmed.source is not None
    assert confirmed.confirmed_by is not None


def test_documented_fact_requires_human_review_record():
    tenant_id, case_id = uuid4(), uuid4()
    with pytest.raises(ValidationError, match="confirmação humana"):
        Fact(
            tenant_id=tenant_id,
            case_id=case_id,
            statement="Fato sintético marcado como documentado sem revisão.",
            state=EvidenceState.DOCUMENTADO,
            source=_page(tenant_id, case_id),
        )


def test_matrix_collections_cannot_be_mutated_in_place():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Fato sintético de teste.",
        source=_page(tenant_id, case_id),
    )
    with pytest.raises(AttributeError):
        matrix.facts.append(fact)
    matrix.add_fact(fact)
    assert matrix.facts == (fact,)


def test_matrix_rejects_direct_cross_tenant_assignment_and_tenant_change():
    matrix, tenant_id, case_id = _matrix()
    foreign_tenant_id = uuid4()
    foreign_fact = Fact(
        tenant_id=foreign_tenant_id,
        case_id=case_id,
        statement="Fato sintético estrangeiro.",
        source=_page(foreign_tenant_id, case_id),
    )
    with pytest.raises(ValueError, match="outra empresa"):
        matrix.facts = (foreign_fact,)
    with pytest.raises(TypeError, match="não podem ser alterados"):
        matrix.tenant_id = uuid4()


def test_matrix_rejects_duplicate_ids():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Fato sintético repetido.",
        source=_page(tenant_id, case_id),
    )
    matrix.add_fact(fact)
    with pytest.raises(ValueError, match="IDs duplicados"):
        matrix.add_fact(fact)
    assert matrix.facts == (fact,)


@pytest.mark.parametrize("kind", ["fact", "allegation", "proof"])
def test_rejected_duplicate_uuid_does_not_mutate_any_collection(kind):
    matrix, tenant_id, case_id = _matrix()
    shared_id = uuid4()
    fact = Fact(
        id=shared_id,
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Fato sintético já registrado.",
        source=_page(tenant_id, case_id),
    )
    matrix.add_fact(fact)
    before = (matrix.facts, matrix.allegations, matrix.proofs, matrix.links)
    duplicate = {
        "fact": Fact(
            id=shared_id,
            tenant_id=tenant_id,
            case_id=case_id,
            statement="Outro fato com UUID repetido.",
            source=_page(tenant_id, case_id, page_number=5),
        ),
        "allegation": Allegation(
            id=shared_id,
            tenant_id=tenant_id,
            case_id=case_id,
            statement="Alegação com UUID repetido.",
            source=_page(tenant_id, case_id, page_number=5),
        ),
        "proof": Proof(
            id=shared_id,
            tenant_id=tenant_id,
            case_id=case_id,
            description="Prova com UUID repetido.",
            source=_page(tenant_id, case_id, page_number=5),
        ),
    }[kind]
    with pytest.raises(ValueError, match="IDs duplicados"):
        getattr(matrix, f"add_{kind}")(duplicate)
    assert (matrix.facts, matrix.allegations, matrix.proofs, matrix.links) == before


def test_matrix_rejects_duplicate_evidence_links():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Fato sintético com vínculo repetido.",
        source=_page(tenant_id, case_id),
    )
    proof = Proof(
        tenant_id=tenant_id,
        case_id=case_id,
        description="Prova sintética com vínculo repetido.",
        source=_page(tenant_id, case_id),
    )
    matrix.add_fact(fact)
    matrix.add_proof(proof)
    matrix.link_proof(subject_id=fact.id, proof_id=proof.id, justification="primeiro")
    with pytest.raises(ValueError, match="vínculos duplicados"):
        matrix.link_proof(subject_id=fact.id, proof_id=proof.id, justification="repetido")


def test_matrix_validates_duplicate_ids_after_mapping_coercion():
    tenant_id, case_id = uuid4(), uuid4()
    fact_id = uuid4()
    payload = {
        "tenant_id": tenant_id,
        "case_id": case_id,
        "facts": [
            {
                "id": fact_id,
                "tenant_id": tenant_id,
                "case_id": case_id,
                "statement": "Primeiro fato sintético.",
                "source": _page(tenant_id, case_id).model_dump(),
            },
            {
                "id": fact_id,
                "tenant_id": tenant_id,
                "case_id": case_id,
                "statement": "Segundo fato sintético com ID repetido.",
                "source": _page(tenant_id, case_id).model_dump(),
            },
        ],
    }
    with pytest.raises(ValidationError, match="IDs duplicados"):
        EvidenceMatrix.model_validate(payload)


def test_matrix_rejects_cross_tenant_mapping_on_assignment_after_coercion():
    tenant_id, case_id = uuid4(), uuid4()
    foreign_tenant_id = uuid4()
    payload = {
        "id": uuid4(),
        "tenant_id": foreign_tenant_id,
        "case_id": case_id,
        "statement": "Fato sintético de outra empresa.",
        "source": _page(foreign_tenant_id, case_id).model_dump(),
    }
    matrix = EvidenceMatrix(tenant_id=tenant_id, case_id=case_id)
    with pytest.raises(ValidationError, match="outra empresa"):
        matrix.facts = [payload]


def test_matrix_rejects_orphan_link_when_rehydrated():
    tenant_id, case_id = uuid4(), uuid4()
    orphan_link = {
        "tenant_id": tenant_id,
        "case_id": case_id,
        "subject_id": uuid4(),
        "proof_id": uuid4(),
        "justification": "Vínculo sintético órfão.",
        "source": _page(tenant_id, case_id).model_dump(),
    }
    with pytest.raises(ValidationError, match="inexistente"):
        EvidenceMatrix.model_validate(
            {"tenant_id": tenant_id, "case_id": case_id, "links": [orphan_link]}
        )


def test_invalid_page_is_rejected():
    tenant_id, case_id = uuid4(), uuid4()
    with pytest.raises(ValidationError):
        _page(tenant_id, case_id, page_number=0)
    with pytest.raises(ValidationError, match="posterior"):
        PageReference(
            tenant_id=tenant_id,
            case_id=case_id,
            document_version_id="doc-versao-sintetica-01",
            page_number=1,
            start_offset=30,
            end_offset=10,
        )


def test_tenant_or_case_divergence_is_rejected():
    matrix, tenant_id, case_id = _matrix()
    other_page = _page(uuid4(), case_id)
    with pytest.raises(ValidationError, match="outra empresa"):
        Fact(
            tenant_id=tenant_id,
            case_id=case_id,
            statement="Fato sintético de empresa diferente.",
            source=other_page,
        )

    proof = Proof(
        tenant_id=tenant_id,
        case_id=case_id,
        description="Comprovante sintético",
        source=_page(tenant_id, case_id),
    )
    matrix.add_proof(proof)
    foreign_tenant_id = uuid4()
    foreign_fact = Fact(
        tenant_id=foreign_tenant_id,
        case_id=case_id,
        statement="Fato de outro escopo.",
        source=_page(foreign_tenant_id, case_id),
    )
    with pytest.raises(ValueError, match="outra empresa"):
        matrix.add_fact(foreign_fact)


def test_allegation_cannot_be_confirmed_without_human_review():
    matrix, tenant_id, case_id = _matrix()
    allegation = Allegation(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="A parte alegou a entrega do produto.",
        source=_page(tenant_id, case_id),
    )
    matrix.add_allegation(allegation)
    with pytest.raises(ValueError, match="conferência humana"):
        matrix.confirm_allegation(
            allegation_id=allegation.id,
            reviewer_id="advogado-sintetico",
            human_reviewed=False,
        )


def test_allegation_confirmation_requires_source_and_human_review():
    matrix, tenant_id, case_id = _matrix()
    allegation = Allegation(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Alegação sintética sem origem.",
    )
    matrix.add_allegation(allegation)
    with pytest.raises(ValueError, match="referência de folha"):
        matrix.confirm_allegation(
            allegation_id=allegation.id,
            reviewer_id="advogado-sintetico",
            human_reviewed=True,
        )


def test_link_requires_existing_proof_and_preserves_page_reference():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="O pagamento consta no documento.",
        source=_page(tenant_id, case_id),
    )
    proof = Proof(
        tenant_id=tenant_id,
        case_id=case_id,
        description="Recibo sintético",
        source=_page(tenant_id, case_id, page_number=5),
    )
    matrix.add_fact(fact)
    matrix.add_proof(proof)
    link = matrix.link_proof(
        subject_id=fact.id, proof_id=proof.id, justification="Trecho do recibo sustenta o fato."
    )
    assert link.source.page_number == 5
    with pytest.raises(ValueError, match="precisam existir"):
        matrix.link_proof(subject_id=uuid4(), proof_id=proof.id, justification="não existe")


def test_proof_from_another_case_cannot_be_added():
    matrix, tenant_id, case_id = _matrix()
    other_case_id = uuid4()
    proof = Proof(
        tenant_id=tenant_id,
        case_id=other_case_id,
        description="Prova de outro caso",
        source=_page(tenant_id, other_case_id),
    )
    with pytest.raises(ValueError, match="outra empresa ou caso"):
        matrix.add_proof(proof)


def test_fact_requires_explicit_human_confirmation():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Fato sintético",
        source=_page(tenant_id, case_id),
    )
    matrix.add_fact(fact)
    with pytest.raises(ValueError, match="conferência humana"):
        matrix.confirm_fact(fact_id=fact.id, reviewer_id="revisor", human_reviewed=False)
    assert matrix.facts[0].confirmed_by is None


def test_link_review_requires_human_and_preserves_source():
    matrix, tenant_id, case_id = _matrix()
    fact = Fact(
        tenant_id=tenant_id,
        case_id=case_id,
        statement="Fato sintético",
        source=_page(tenant_id, case_id),
    )
    proof = Proof(
        tenant_id=tenant_id,
        case_id=case_id,
        description="Recibo sintético",
        source=_page(tenant_id, case_id, page_number=5),
    )
    matrix.add_fact(fact)
    matrix.add_proof(proof)
    link = matrix.link_proof(
        subject_id=fact.id, proof_id=proof.id, justification="Recibo sustenta o fato"
    )
    with pytest.raises(ValueError, match="conferência humana"):
        matrix.confirm_link(
            subject_id=fact.id, proof_id=proof.id, reviewer_id="revisor", human_reviewed=False
        )
    reviewed = matrix.confirm_link(
        subject_id=fact.id, proof_id=proof.id, reviewer_id="revisor", human_reviewed=True
    )
    assert reviewed.reviewed_by is not None
    assert reviewed.source == link.source == proof.source
    wrong = link.model_copy(update={"source": _page(tenant_id, case_id, page_number=6)})
    with pytest.raises(ValidationError, match="folha da prova"):
        EvidenceMatrix(
            tenant_id=tenant_id, case_id=case_id, facts=(fact,), proofs=(proof,), links=(wrong,)
        )


def test_blank_source_and_reviewer_are_rejected():
    from datetime import UTC, datetime

    from dz23_api.ap40_facts import HumanReview

    tenant_id, case_id = uuid4(), uuid4()
    with pytest.raises(ValidationError):
        PageReference(tenant_id=tenant_id, case_id=case_id, document_version_id="  ", page_number=1)
    with pytest.raises(ValidationError):
        HumanReview(reviewer_id=" ", reviewed_at=datetime.now(UTC))
