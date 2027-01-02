from __future__ import annotations

from typing import Annotated
from uuid import UUID

import psycopg
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from .database import DatabaseUnavailable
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
MAX_PAGE_NUMBER = 2_147_483_647


def _not_found(detail: str = "Página não encontrada.") -> None:
    raise HTTPException(status_code=404, detail=detail)


def _execute(connection, query: str, params: tuple[object, ...]):
    try:
        return connection.execute(query, params)
    except (psycopg.OperationalError, psycopg.InterfaceError) as exc:
        raise DatabaseUnavailable("Falha ao consultar a página dos autos") from exc


def _fetchone(result):
    try:
        return result.fetchone()
    except (psycopg.OperationalError, psycopg.InterfaceError) as exc:
        raise DatabaseUnavailable("Falha ao consultar a página dos autos") from exc


def _fetchall(result):
    try:
        return result.fetchall()
    except (psycopg.OperationalError, psycopg.InterfaceError) as exc:
        raise DatabaseUnavailable("Falha ao consultar a página dos autos") from exc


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
    if not 1 <= page_number <= MAX_PAGE_NUMBER:
        _not_found()
    result = _execute(
        context.connection,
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
    )
    row = _fetchone(result)
    if row is None:
        _not_found()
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
    if not 1 <= limite <= 100:
        raise HTTPException(status_code=422, detail="O limite deve estar entre 1 e 100.")
    term = " ".join(payload.termo.split())
    if not term:
        return PageSearchResponse(items=[], total=0)
    escaped_term = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    result = _execute(
        context.connection,
        """
        SELECT p.id, p.document_id, p.page_number, d.original_name,
               substring(p.text_content FROM
                   greatest(position(lower(%s) in lower(p.text_content)) - 100, 1)
                   FOR 320), count(*) OVER ()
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
        (term, case_id, f"%{escaped_term}%", limite),
    )
    rows = _fetchall(result)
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
