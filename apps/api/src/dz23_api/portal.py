from __future__ import annotations

from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict

from .tenant_context import PortalReadContext, TenantContext


class PortalContext(BaseModel):
    model_config = ConfigDict(extra="forbid")

    display_name: str


class PortalCounts(BaseModel):
    model_config = ConfigDict(extra="forbid")

    processes: int


class PortalSummary(BaseModel):
    model_config = ConfigDict(extra="forbid")

    context: PortalContext
    counts: PortalCounts


class PortalProcessItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    title: str
    process_number: str | None = None
    court: str | None = None
    court_branch: str | None = None
    status: str
    priority: str | None = None
    created_at: datetime
    updated_at: datetime


class PortalProcessList(BaseModel):
    model_config = ConfigDict(extra="forbid")

    items: list[PortalProcessItem]
    total: int


router = APIRouter(prefix="/api/v1/portal", tags=["portal"])


def _client_access(context: TenantContext) -> str:
    row = context.connection.execute(
        """
        SELECT client_id, client_name
        FROM f103_portal_client_access
        WHERE tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
          AND user_id = current_setting('app.user_id', true)
          AND is_active = true
        """
    ).fetchone()
    if row is None:
        raise HTTPException(
            status_code=403,
            detail="A identidade autenticada não possui vínculo ativo com um cliente do Portal.",
        )
    return str(row[1])


def _process_scope_sql() -> str:
    return """
        FROM f102_cases AS c
        WHERE c.tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
          AND c.deleted_at IS NULL
          AND EXISTS (
              SELECT 1
              FROM f103_portal_client_access AS a
              WHERE a.tenant_id = c.tenant_id
                AND a.user_id = current_setting('app.user_id', true)
                AND a.client_id = c.client_id
                AND a.is_active = true
          )
    """


@router.get("/resumo", response_model=PortalSummary)
def get_portal_summary(context: PortalReadContext) -> PortalSummary:
    client_name = _client_access(context)
    process_count = int(
        context.connection.execute("SELECT count(*) " + _process_scope_sql()).fetchone()[0]
    )
    return PortalSummary(
        context=PortalContext(display_name=client_name),
        counts=PortalCounts(processes=process_count),
    )


@router.get("/processos", response_model=PortalProcessList)
def list_portal_processes(context: PortalReadContext) -> PortalProcessList:
    _client_access(context)
    scope = _process_scope_sql()
    total = int(context.connection.execute("SELECT count(*) " + scope).fetchone()[0])
    rows = context.connection.execute(
        """
        SELECT c.id, c.title, c.process_number, c.court, c.court_branch,
               c.status, c.priority, c.created_at, c.updated_at
        """
        + scope
        + " ORDER BY c.updated_at DESC, c.id DESC LIMIT 100"
    ).fetchall()
    return PortalProcessList(
        items=[
            PortalProcessItem(
                id=row[0],
                title=row[1],
                process_number=row[2],
                court=row[3],
                court_branch=row[4],
                status=row[5],
                priority=row[6],
                created_at=row[7],
                updated_at=row[8],
            )
            for row in rows
        ],
        total=total,
    )
