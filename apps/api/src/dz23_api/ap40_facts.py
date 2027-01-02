"""Contratos determinísticos da AP-40: fatos, alegações e provas.

Este módulo é deliberadamente independente de rota, banco, OCR, IA e rede.
Ele representa apenas material já localizado em uma folha dos autos. Conteúdo
sem origem não pode ser transformado em fato confirmado por este contrato.
"""

from __future__ import annotations

from collections.abc import Sequence
from datetime import UTC, datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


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

    @field_validator("document_version_id")
    @classmethod
    def document_version_is_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("referência exige versão de documento")
        return value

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

    @field_validator("reviewer_id")
    @classmethod
    def reviewer_is_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("conferência exige revisor identificado")
        return value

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
        if self.state == EvidenceState.DOCUMENTADO and self.confirmed_by is None:
            raise ValueError("fato documentado exige confirmação humana")
        if self.confirmed_by is not None and self.state != EvidenceState.DOCUMENTADO:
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
    # Tuples prevent callers from bypassing tenant/case validation with an
    # in-place append. Mutator methods below replace the tuple after checking
    # the new item, so every state transition is validated by Pydantic.
    facts: tuple[Fact, ...] = Field(default_factory=tuple)
    allegations: tuple[Allegation, ...] = Field(default_factory=tuple)
    proofs: tuple[Proof, ...] = Field(default_factory=tuple)
    links: tuple[EvidenceLink, ...] = Field(default_factory=tuple)

    def __setattr__(self, name: str, value: object) -> None:
        """Keep aggregate scope invariants on direct assignment too."""
        if name in {"tenant_id", "case_id"} and name in self.__dict__:
            if value != self.__dict__[name]:
                raise TypeError("empresa e caso não podem ser alterados na matriz")
        super().__setattr__(name, value)

    @field_validator("facts", "allegations", "proofs", "links")
    @classmethod
    def validate_collection_scope(cls, value, info):
        tenant_id = info.data.get("tenant_id")
        case_id = info.data.get("case_id")
        if tenant_id is None or case_id is None:
            return value
        for item in value:
            _assert_scope(tenant_id, case_id, item)
        ids = [item.id for item in value if hasattr(item, "id")]
        if len(ids) != len(set(ids)):
            raise ValueError("a matriz não aceita IDs duplicados")
        if value and isinstance(value[0], EvidenceLink):
            if len({(link.subject_id, link.proof_id) for link in value}) != len(value):
                raise ValueError("a matriz não aceita vínculos duplicados")
        return value

    @model_validator(mode="after")
    def validate_all_scope(self) -> EvidenceMatrix:
        for item in (*self.facts, *self.allegations, *self.proofs, *self.links):
            if item.tenant_id != self.tenant_id or item.case_id != self.case_id:
                raise ValueError("item pertence a outra empresa ou caso")
        for collection in (self.facts, self.allegations, self.proofs):
            ids = [item.id for item in collection]
            if len(ids) != len(set(ids)):
                raise ValueError("a matriz não aceita IDs duplicados")
        if len({(link.subject_id, link.proof_id) for link in self.links}) != len(self.links):
            raise ValueError("a matriz não aceita vínculos duplicados")
        subject_ids = {item.id for item in (*self.facts, *self.allegations)}
        proof_ids = {item.id for item in self.proofs}
        for link in self.links:
            if link.subject_id not in subject_ids or link.proof_id not in proof_ids:
                raise ValueError("vínculo aponta para fato, alegação ou prova inexistente")
            proof = next(item for item in self.proofs if item.id == link.proof_id)
            if link.source != proof.source:
                raise ValueError("a origem do vínculo deve corresponder à folha da prova")
        all_ids = [item.id for item in (*self.facts, *self.allegations, *self.proofs)]
        if len(all_ids) != len(set(all_ids)):
            raise ValueError("a matriz não aceita IDs duplicados entre tipos")
        return self

    def add_fact(self, fact: Fact) -> None:
        _assert_scope(self.tenant_id, self.case_id, fact)
        if any(item.id == fact.id for item in self.facts):
            raise ValueError("a matriz não aceita IDs duplicados")
        self.facts = (*self.facts, fact)

    def add_allegation(self, allegation: Allegation) -> None:
        _assert_scope(self.tenant_id, self.case_id, allegation)
        if any(item.id == allegation.id for item in self.allegations):
            raise ValueError("a matriz não aceita IDs duplicados")
        self.allegations = (*self.allegations, allegation)

    def add_proof(self, proof: Proof) -> None:
        _assert_scope(self.tenant_id, self.case_id, proof)
        if any(item.id == proof.id for item in self.proofs):
            raise ValueError("a matriz não aceita IDs duplicados")
        self.proofs = (*self.proofs, proof)

    def link_proof(self, *, subject_id: UUID, proof_id: UUID, justification: str) -> EvidenceLink:
        subject = next(
            (item for item in (*self.facts, *self.allegations) if item.id == subject_id), None
        )
        proof = next((item for item in self.proofs if item.id == proof_id), None)
        if subject is None or proof is None:
            raise ValueError("fato, alegação e prova precisam existir no mesmo caso")
        if any(link.subject_id == subject_id and link.proof_id == proof_id for link in self.links):
            raise ValueError("a matriz não aceita vínculos duplicados")
        link = EvidenceLink(
            tenant_id=self.tenant_id,
            case_id=self.case_id,
            subject_id=subject_id,
            proof_id=proof_id,
            justification=justification,
            source=proof.source,
        )
        self.links = (*self.links, link)
        return link

    def confirm_fact(self, *, fact_id: UUID, reviewer_id: str, human_reviewed: bool) -> Fact:
        if human_reviewed is not True:
            raise ValueError("fato só pode ser confirmado após conferência humana")
        fact = _find(self.facts, fact_id, "fato")
        updated = fact.model_copy(
            update={
                "state": EvidenceState.DOCUMENTADO,
                "confirmed_by": _review(reviewer_id),
            }
        )
        facts = list(self.facts)
        facts[facts.index(fact)] = updated
        self.facts = tuple(facts)
        return updated

    def confirm_allegation(
        self, *, allegation_id: UUID, reviewer_id: str, human_reviewed: bool
    ) -> Allegation:
        allegation = _find(self.allegations, allegation_id, "alegação")
        if human_reviewed is not True:
            raise ValueError("alegação só pode ser confirmada após conferência humana")
        if allegation.source is None:
            raise ValueError("alegação confirmada exige referência de folha")
        updated = allegation.model_copy(update={"confirmed_by": _review(reviewer_id)})
        allegations = list(self.allegations)
        allegations[allegations.index(allegation)] = updated
        self.allegations = tuple(allegations)
        return updated

    def confirm_link(
        self, *, subject_id: UUID, proof_id: UUID, reviewer_id: str, human_reviewed: bool
    ) -> EvidenceLink:
        if human_reviewed is not True:
            raise ValueError("vínculo só pode ser confirmado após conferência humana")
        for index, link in enumerate(self.links):
            if link.subject_id == subject_id and link.proof_id == proof_id:
                updated = link.model_copy(update={"reviewed_by": _review(reviewer_id)})
                links = list(self.links)
                links[index] = updated
                self.links = tuple(links)
                return updated
        raise ValueError("vínculo não encontrado")


def _assert_scope(tenant_id: UUID, case_id: UUID, item: object | None) -> None:
    if item is None:
        return
    if getattr(item, "tenant_id", None) != tenant_id or getattr(item, "case_id", None) != case_id:
        raise ValueError("item pertence a outra empresa ou caso")


def _find(items: Sequence[Fact | Allegation], item_id: UUID, label: str) -> Fact | Allegation:
    for item in items:
        if item.id == item_id:
            return item
    raise ValueError(f"{label} não encontrado")


def _review(reviewer_id: str) -> HumanReview:
    return HumanReview(reviewer_id=reviewer_id, reviewed_at=datetime.now(UTC))
