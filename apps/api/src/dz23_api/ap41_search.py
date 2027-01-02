"""Busca autorizada em conteúdo de casos para a AP-41.

Esta fatia é um núcleo puro, sem rota, banco ou rede. A camada de integração
deve fornecer somente registros já carregados e uma autorização derivada da
identidade autenticada. O termo nunca faz parte da URL de navegação.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum
from heapq import nsmallest
from urllib.parse import quote
from uuid import UUID

MAX_TERM_LENGTH = 120
MAX_RESULTS = 100


class SearchErrorCode(StrEnum):
    EMPTY_TERM = "empty_term"
    TERM_TOO_LONG = "term_too_long"
    ROLE_NOT_ALLOWED = "role_not_allowed"
    CASE_NOT_AVAILABLE = "case_not_available"


class SearchAuthorizationError(PermissionError):
    """Falha de autorização sem revelar se um caso restrito existe."""

    def __init__(self, code: SearchErrorCode):
        self.code = code
        super().__init__(code.value)


@dataclass(frozen=True, slots=True)
class SearchActor:
    """Autorização server-side já resolvida para a operação de busca."""

    subject: str
    tenant_id: UUID
    role: str
    permitted_case_ids: frozenset[UUID]


@dataclass(frozen=True, slots=True)
class SearchCase:
    id: UUID
    tenant_id: UUID


@dataclass(frozen=True, slots=True)
class SearchPage:
    case_id: UUID
    tenant_id: UUID
    page_number: int
    text: str


@dataclass(frozen=True, slots=True)
class SearchResult:
    case_id: UUID
    page_number: int
    snippet: str


_ALLOWED_ROLES = frozenset({"admin_empresa", "advogado"})


def validate_term(term: str) -> str:
    """Normaliza espaço periférico e rejeita entrada vazia ou excessiva."""

    normalized = term.strip()
    if not normalized:
        raise ValueError(SearchErrorCode.EMPTY_TERM.value)
    if len(normalized) > MAX_TERM_LENGTH:
        raise ValueError(SearchErrorCode.TERM_TOO_LONG.value)
    return normalized


def _ensure_search_role(actor: SearchActor) -> None:
    if actor.role not in _ALLOWED_ROLES:
        raise SearchAuthorizationError(SearchErrorCode.ROLE_NOT_ALLOWED)


def _authorized_case_ids(actor: SearchActor, cases: tuple[SearchCase, ...]) -> frozenset[UUID]:
    _ensure_search_role(actor)
    case_ids = {
        case.id
        for case in cases
        if case.tenant_id == actor.tenant_id and case.id in actor.permitted_case_ids
    }
    return frozenset(case_ids)


def _case_scope(
    actor: SearchActor, cases: tuple[SearchCase, ...], case_id: UUID
) -> frozenset[UUID]:
    authorized = _authorized_case_ids(actor, cases)
    if case_id not in authorized:
        # A single public error prevents enumeration of another tenant's cases.
        raise SearchAuthorizationError(SearchErrorCode.CASE_NOT_AVAILABLE)
    return frozenset({case_id})


def _snippet(text: str, term: str, *, radius: int = 80) -> str:
    folded_parts: list[str] = []
    folded_offsets: list[int] = []
    for original_index, character in enumerate(text):
        folded_character = character.casefold()
        folded_parts.append(folded_character)
        folded_offsets.extend([original_index] * len(folded_character))
    folded_text = "".join(folded_parts)
    folded_term = term.casefold()
    index = folded_text.find(folded_term)
    if index < 0:
        return text[: radius * 2].strip()
    match_end = index + len(folded_term)
    original_start = folded_offsets[index]
    original_end = folded_offsets[match_end - 1] + 1
    start = max(0, original_start - radius)
    end = min(len(text), original_end + radius)
    prefix = "…" if start else ""
    suffix = "…" if end < len(text) else ""
    return f"{prefix}{text[start:end].strip()}{suffix}"


def search_pages(
    *,
    actor: SearchActor,
    cases: tuple[SearchCase, ...],
    pages: tuple[SearchPage, ...],
    term: str,
    case_id: UUID | None = None,
    max_results: int = MAX_RESULTS,
) -> tuple[SearchResult, ...]:
    """Busca somente em páginas que pertencem ao escopo autorizado.

    ``pages`` pode vir de um índice local ou de uma camada de persistência,
    mas esta função não faz I/O. Registros com tenant divergente são sempre
    descartados, mesmo quando o `case_id` está na lista de permissões.
    """

    normalized_term = validate_term(term)
    if max_results < 1 or max_results > MAX_RESULTS:
        raise ValueError("max_results inválido")
    case_scope = (
        _case_scope(actor, cases, case_id)
        if case_id is not None
        else _authorized_case_ids(actor, cases)
    )
    folded_term = normalized_term.casefold()

    def matches():
        for page in pages:
            if page.tenant_id != actor.tenant_id or page.case_id not in case_scope:
                continue
            if folded_term not in page.text.casefold():
                continue
            yield page

    # A ordenação precede o limite para que a ordem de leitura não altere a seleção.
    selected = nsmallest(
        max_results,
        matches(),
        # O texto fecha o empate entre registros que apontam para a mesma
        # folha. Assim, max_results não depende da ordem de entrada.
        key=lambda page: (page.case_id.int, page.page_number, page.text),
    )
    return tuple(
        SearchResult(
            case_id=page.case_id,
            page_number=page.page_number,
            snippet=_snippet(page.text, normalized_term),
        )
        for page in selected
    )


def build_search_url(*, case_id: UUID | None = None) -> str:
    """Gera a rota de navegação sem colocar o termo de busca na URL."""

    if case_id is None:
        return "/busca"
    return f"/casos/{quote(str(case_id), safe='')}/busca"
