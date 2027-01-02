from __future__ import annotations

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from .tenant_context import CasesReadContext


class PageView(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: UUID
    document_id: UUID
    page_id: UUID
    page_number: int
    document_name: str
    status: str
    text_source: str | None
    text_content: str | None
    ocr_confidence: float | None


class PageSearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    termo: str = Field(min_length=1, max_length=200)


class PageSearchHit(BaseModel):
    model_config = ConfigDict(extra="forbid")

    page_id: UUID
    document_id: UUID
    page_number: int
    document_name: str
    trecho: str


class PageSearchResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    items: list[PageSearchHit]
    total: int


router = APIRouter(prefix="/api/v1", tags=["visualizador"])


def _not_found(detail: str = "Página não encontrada.") -> None:
    raise HTTPException(status_code=404, detail=detail)


def _ensure_page_is_readable(*, status: str, text_content: str | None) -> None:
    """Keep non-readable inventory states out of the successful page contract."""
    if status == "pronta" and text_content is not None:
        return
    if status in {"pendente", "processando"}:
        detail = "A página ainda está sendo processada."
    elif status in {"falhou", "ilegivel"}:
        detail = "A página não está disponível para leitura."
    else:
        detail = "A página não está disponível para leitura."
    raise HTTPException(status_code=409, detail=detail)


@router.get(
    "/casos/{case_id}/documentos/{document_id}/paginas/{page_number}",
    response_model=PageView,
)
def get_page(
    case_id: UUID,
    document_id: UUID,
    page_number: int,
    context: CasesReadContext,
) -> PageView:
    if page_number < 1:
        _not_found()
    row = context.connection.execute(
        """
        SELECT d.case_id, d.id, p.id, p.page_number, d.original_name,
               p.status, p.text_source, p.text_content, p.ocr_confidence
        FROM f201_document_pages AS p
        JOIN f201_documents AS d
          ON d.tenant_id = p.tenant_id AND d.id = p.document_id
        JOIN f102_cases AS c
          ON c.tenant_id = d.tenant_id AND c.id = d.case_id
        WHERE d.tenant_id = current_setting('app.tenant_id', true)::uuid
          AND c.deleted_at IS NULL
          AND d.case_id = %s AND d.id = %s AND p.page_number = %s
        """,
        (case_id, document_id, page_number),
    ).fetchone()
    if row is None:
        _not_found()
    _ensure_page_is_readable(status=row[5], text_content=row[7])
    return PageView(
        case_id=row[0],
        document_id=row[1],
        page_id=row[2],
        page_number=row[3],
        document_name=row[4],
        status=row[5],
        text_source=row[6],
        text_content=row[7],
        ocr_confidence=float(row[8]) if row[8] is not None else None,
    )


@router.post("/casos/{case_id}/visualizador/busca", response_model=PageSearchResponse)
def search_pages(
    case_id: UUID,
    payload: PageSearchRequest,
    context: CasesReadContext,
    limite: Annotated[int, Query(ge=1, le=100)] = 50,
) -> PageSearchResponse:
    term = " ".join(payload.termo.split())
    if not term:
        return PageSearchResponse(items=[], total=0)
    escaped_term = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    rows = context.connection.execute(
        """
        SELECT p.id, p.document_id, p.page_number, d.original_name,
               left(p.text_content, 320), count(*) OVER ()
        FROM f201_document_pages AS p
        JOIN f201_documents AS d
          ON d.tenant_id = p.tenant_id AND d.id = p.document_id
        JOIN f102_cases AS c
          ON c.tenant_id = d.tenant_id AND c.id = d.case_id
        WHERE d.tenant_id = current_setting('app.tenant_id', true)::uuid
          AND c.deleted_at IS NULL AND d.case_id = %s
          AND p.status = 'pronta' AND p.text_content ILIKE %s ESCAPE '\\'
        ORDER BY d.created_at, d.id, p.page_number
        LIMIT %s
        """,
        (case_id, f"%{escaped_term}%", limite),
    ).fetchall()
    return PageSearchResponse(
        items=[
            PageSearchHit(
                page_id=row[0],
                document_id=row[1],
                page_number=row[2],
                document_name=row[3],
                trecho=row[4] or "",
            )
            for row in rows
        ],
        total=int(rows[0][5]) if rows else 0,
    )
