"""Contratos determinísticos da AP-40: fatos, alegações e provas.

Este módulo é deliberadamente independente de rota, banco, OCR, IA e rede.
Ele representa apenas material já localizado em uma folha dos autos. Conteúdo
sem origem não pode ser transformado em fato confirmado por este contrato.
"""

from __future__ import annotations

from datetime import UTC, datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field, model_validator


class EvidenceState(StrEnum):
    DOCUMENTADO = "documentado"
    ALEGADO = "alegado"
    INFERIDO = "inferido"
    CONTRADITORIO = "contraditorio"
    AUSENTE = "ausente"


class PageReference(BaseModel):
    """Localização verificável de um trecho dos autos."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    tenant_id: UUID
    case_id: UUID
    document_version_id: str = Field(min_length=1, max_length=200)
    page_number: int = Field(ge=1)
    start_offset: int | None = Field(default=None, ge=0)
    end_offset: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def offsets_are_ordered(self) -> PageReference:
        if self.start_offset is not None and self.end_offset is not None:
            if self.end_offset <= self.start_offset:
                raise ValueError("o fim do trecho deve ser posterior ao início")
        return self


class HumanReview(BaseModel):
    """Registro mínimo de conferência humana, sem conteúdo dos autos."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    reviewer_id: str = Field(min_length=1, max_length=255)
    reviewed_at: datetime

    @model_validator(mode="after")
    def timestamp_has_timezone(self) -> HumanReview:
        if self.reviewed_at.tzinfo is None:
            raise ValueError("a conferência humana precisa de data com fuso horário")
        return self


class Fact(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    id: UUID = Field(default_factory=uuid4)
    tenant_id: UUID
    case_id: UUID
    statement: str = Field(min_length=1, max_length=10_000)
    state: EvidenceState = EvidenceState.ALEGADO
    source: PageReference
    confirmed_by: HumanReview | None = None

    @model_validator(mode="after")
    def validate_confirmation_source(self) -> Fact:
        _assert_scope(self.tenant_id, self.case_id, self.source)
        if self.confirmed_by is not None and self.state is not EvidenceState.DOCUMENTADO:
            raise ValueError("fato confirmado precisa estar no estado documentado")
        return self


class Allegation(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    id: UUID = Field(default_factory=uuid4)
    tenant_id: UUID
    case_id: UUID
    statement: str = Field(min_length=1, max_length=10_000)
    source: PageReference | None = None
    confirmed_by: HumanReview | None = None

    @model_validator(mode="after")
    def validate_scope_and_confirmation(self) -> Allegation:
        _assert_scope(self.tenant_id, self.case_id, self.source)
        if self.confirmed_by is not None and self.source is None:
            raise ValueError("alegação confirmada exige referência de folha")
        return self


class Proof(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    id: UUID = Field(default_factory=uuid4)
    tenant_id: UUID
    case_id: UUID
    description: str = Field(min_length=1, max_length=10_000)
    source: PageReference
    state: EvidenceState = EvidenceState.DOCUMENTADO

    @model_validator(mode="after")
    def validate_source_scope(self) -> Proof:
        _assert_scope(self.tenant_id, self.case_id, self.source)
        return self


class EvidenceLink(BaseModel):
    """Vínculo revisável entre uma alegação/fato e uma prova localizada."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    tenant_id: UUID
    case_id: UUID
    subject_id: UUID
    proof_id: UUID
    justification: str = Field(min_length=1, max_length=10_000)
    source: PageReference
    reviewed_by: HumanReview | None = None

    @model_validator(mode="after")
    def validate_link_scope(self) -> EvidenceLink:
        _assert_scope(self.tenant_id, self.case_id, self.source)
        return self


class EvidenceMatrix(BaseModel):
    """Matriz em memória da AP-40; não é persistência nem autorização."""

    model_config = ConfigDict(extra="forbid", validate_assignment=True)

    tenant_id: UUID
    case_id: UUID
    facts: list[Fact] = Field(default_factory=list)
    allegations: list[Allegation] = Field(default_factory=list)
    proofs: list[Proof] = Field(default_factory=list)
    links: list[EvidenceLink] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_all_scope(self) -> EvidenceMatrix:
        for item in (*self.facts, *self.allegations, *self.proofs, *self.links):
            if item.tenant_id != self.tenant_id or item.case_id != self.case_id:
                raise ValueError("item pertence a outra empresa ou caso")
        return self

    def add_fact(self, fact: Fact) -> None:
        _assert_scope(self.tenant_id, self.case_id, fact)
        self.facts.append(fact)

    def add_allegation(self, allegation: Allegation) -> None:
        _assert_scope(self.tenant_id, self.case_id, allegation)
        self.allegations.append(allegation)

    def add_proof(self, proof: Proof) -> None:
        _assert_scope(self.tenant_id, self.case_id, proof)
        self.proofs.append(proof)

    def link_proof(self, *, subject_id: UUID, proof_id: UUID, justification: str) -> EvidenceLink:
        subject = next(
            (item for item in (*self.facts, *self.allegations) if item.id == subject_id), None
        )
        proof = next((item for item in self.proofs if item.id == proof_id), None)
        if subject is None or proof is None:
            raise ValueError("fato, alegação e prova precisam existir no mesmo caso")
        link = EvidenceLink(
            tenant_id=self.tenant_id,
            case_id=self.case_id,
            subject_id=subject_id,
            proof_id=proof_id,
            justification=justification,
            source=proof.source,
        )
        self.links.append(link)
        return link

    def confirm_fact(self, *, fact_id: UUID, reviewer_id: str) -> Fact:
        fact = _find(self.facts, fact_id, "fato")
        updated = fact.model_copy(
            update={
                "state": EvidenceState.DOCUMENTADO,
                "confirmed_by": _review(reviewer_id),
            }
        )
        self.facts[self.facts.index(fact)] = updated
        return updated

    def confirm_allegation(
        self, *, allegation_id: UUID, reviewer_id: str, human_reviewed: bool
    ) -> Allegation:
        allegation = _find(self.allegations, allegation_id, "alegação")
        if not human_reviewed:
            raise ValueError("alegação só pode ser confirmada após conferência humana")
        if allegation.source is None:
            raise ValueError("alegação confirmada exige referência de folha")
        updated = allegation.model_copy(update={"confirmed_by": _review(reviewer_id)})
        self.allegations[self.allegations.index(allegation)] = updated
        return updated


def _assert_scope(tenant_id: UUID, case_id: UUID, item: object | None) -> None:
    if item is None:
        return
    if getattr(item, "tenant_id", None) != tenant_id or getattr(item, "case_id", None) != case_id:
        raise ValueError("item pertence a outra empresa ou caso")


def _find(items: list[Fact] | list[Allegation], item_id: UUID, label: str) -> Fact | Allegation:
    for item in items:
        if item.id == item_id:
            return item
    raise ValueError(f"{label} não encontrado")


def _review(reviewer_id: str) -> HumanReview:
    return HumanReview(reviewer_id=reviewer_id, reviewed_at=datetime.now(UTC))
