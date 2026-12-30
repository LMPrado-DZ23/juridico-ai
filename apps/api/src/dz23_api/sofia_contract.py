"""Contrato seguro da Sofia para consulta fundamentada de autos.

Esta fatia define somente a fronteira de domínio. Ela não acessa banco, não
expõe rota, não chama provedores e não executa ações. O caso e a empresa são
resolvidos pelo contexto autenticado do servidor, nunca por um campo enviado
como autoridade pelo cliente.
"""

from __future__ import annotations

from enum import StrEnum
from typing import Final
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .prompt_boundary import GroundedExcerpt, build_grounded_input

MAX_QUESTION_CHARS: Final = 4_000
MAX_ANSWER_CHARS: Final = 12_000
MAX_EVIDENCE_ITEMS: Final = 50


class SofiaRequestKind(StrEnum):
    CONSULTA = "consulta"
    ACAO_SENSIVEL = "acao_sensivel"


class SofiaEvidence(BaseModel):
    """Fonte mínima que pode fundamentar uma resposta da Sofia."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    tenant_id: UUID
    document_id: str = Field(min_length=1, max_length=200, pattern=r"^[A-Za-z0-9_-]+$")
    page_number: int = Field(ge=1)
    source_label: str = Field(min_length=1, max_length=500)
    excerpt: str = Field(min_length=1, max_length=100_000)

    @field_validator("source_label")
    @classmethod
    def _source_label_has_no_controls(cls, value: str) -> str:
        if any(ord(char) < 0x20 and char not in "\n\r\t" for char in value):
            raise ValueError("identificador de fonte inválido")
        return value.strip()


class SofiaConversationRequest(BaseModel):
    """Pedido de conversa; tenant não é aceito como autoridade do cliente."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    case_id: UUID
    question: str = Field(min_length=1, max_length=MAX_QUESTION_CHARS)
    kind: SofiaRequestKind = SofiaRequestKind.CONSULTA

    @field_validator("question")
    @classmethod
    def _question_is_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("pergunta obrigatória")
        return value


class SofiaRequestContext(BaseModel):
    """Contexto confiável que deverá ser criado pelo servidor autenticado."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    tenant_id: UUID
    case_id: UUID
    subject: str = Field(min_length=1, max_length=128)

    @model_validator(mode="after")
    def _case_must_match_request_context(self) -> SofiaRequestContext:
        return self


class SofiaCitation(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    document_id: str = Field(min_length=1, max_length=200, pattern=r"^[A-Za-z0-9_-]+$")
    page_number: int = Field(ge=1)
    source_label: str = Field(min_length=1, max_length=500)


class SofiaReply(BaseModel):
    """Resposta que não pode existir sem fonte ou declaração de não localização."""

    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)

    case_id: UUID
    found: bool
    answer: str = Field(min_length=1, max_length=MAX_ANSWER_CHARS)
    citations: tuple[SofiaCitation, ...] = Field(max_length=MAX_EVIDENCE_ITEMS)
    not_found_reason: str | None = Field(default=None, max_length=500)
    action_refused: bool = False

    @model_validator(mode="after")
    def _evidence_or_not_found(self) -> SofiaReply:
        if self.found and not self.citations:
            raise ValueError("resposta encontrada exige ao menos uma fonte com página")
        if not self.found and not self.not_found_reason:
            raise ValueError("resposta sem resultado deve declarar que não encontrou")
        if self.found and self.not_found_reason is not None:
            raise ValueError("resposta encontrada não pode declarar ausência de resultado")
        return self


def _refused_reply(*, case_id: UUID, reason: str) -> SofiaReply:
    return SofiaReply(
        case_id=case_id,
        found=False,
        answer=(
            "Não posso executar essa ação sensível. Posso apenas consultar os autos "
            "com fonte e página."
        ),
        citations=(),
        not_found_reason=reason,
        action_refused=True,
    )


def build_sofia_context(
    request: SofiaConversationRequest,
    context: SofiaRequestContext,
    evidence: tuple[SofiaEvidence, ...],
) -> tuple[str, str]:
    """Prepara contexto não confiável para futura IA, sem conceder autoridade.

    O contexto deve vir de uma consulta já autorizada para `context.tenant_id` e
    `context.case_id`. Esta função recusa divergência de caso e não recebe
    `tenant_id` do pedido.
    """

    if request.case_id != context.case_id:
        raise ValueError("caso fora do contexto autorizado")
    if request.kind is SofiaRequestKind.ACAO_SENSIVEL:
        raise PermissionError("ações sensíveis são recusadas pela Sofia")
    if len(evidence) > MAX_EVIDENCE_ITEMS:
        raise ValueError("quantidade de fontes excede o limite")
    if any(item.tenant_id != context.tenant_id for item in evidence):
        raise PermissionError("fonte fora do escritório autorizado")

    excerpts = [
        GroundedExcerpt(
            document_id=item.document_id,
            page_number=item.page_number,
            text=item.excerpt,
        )
        for item in evidence
    ]
    system_instruction = (
        "Você é a Sofia, assistente de consulta jurídica. Responda somente com base "
        "nas fontes fornecidas. Toda afirmação deve apontar documento e página; "
        "se as fontes não responderem, declare que não encontrou. Nunca execute "
        "ações, altere autos, envie mensagens, aprove documentos ou mude permissões."
    )
    return build_grounded_input(system_instruction=system_instruction, excerpts=excerpts)


def build_sofia_reply(
    *,
    request: SofiaConversationRequest,
    context: SofiaRequestContext,
    answer: str,
    evidence: tuple[SofiaEvidence, ...],
    used_documents: tuple[tuple[str, int], ...],
) -> SofiaReply:
    """Valida a resposta produzida por uma camada futura antes de exibi-la."""

    if request.case_id != context.case_id:
        raise PermissionError("caso fora do contexto autorizado")
    if any(item.tenant_id != context.tenant_id for item in evidence):
        raise PermissionError("fonte fora do escritório autorizado")
    if request.kind is SofiaRequestKind.ACAO_SENSIVEL:
        return _refused_reply(case_id=request.case_id, reason="ação sensível recusada")

    available = {(item.document_id, item.page_number, item.source_label) for item in evidence}
    citations: list[SofiaCitation] = []
    for document_id, page_number in used_documents:
        matches = [
            item
            for item in evidence
            if item.document_id == document_id and item.page_number == page_number
        ]
        if not matches:
            raise ValueError("a resposta citou documento ou página que não foi fornecido")
        item = matches[0]
        key = (item.document_id, item.page_number, item.source_label)
        if key not in available:
            raise ValueError("fonte citada não pertence ao caso autorizado")
        citations.append(
            SofiaCitation(
                document_id=item.document_id,
                page_number=item.page_number,
                source_label=item.source_label,
            )
        )

    if citations:
        return SofiaReply(
            case_id=request.case_id,
            found=True,
            answer=answer,
            citations=tuple(citations),
        )
    return SofiaReply(
        case_id=request.case_id,
        found=False,
        answer="Não encontrei informação suficiente nas fontes autorizadas para responder.",
        citations=(),
        not_found_reason="nenhuma fonte autorizada respondeu à pergunta",
    )
