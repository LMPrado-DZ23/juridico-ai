from __future__ import annotations

import json
from datetime import datetime
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Query, status
from psycopg.errors import UniqueViolation
from pydantic import BaseModel, ConfigDict, Field

from .tenant_context import PortalManageContext, PortalReadContext, TenantContext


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


class ClientCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    display_name: str = Field(min_length=1, max_length=240)
    legacy_client_id: str | None = Field(default=None, min_length=1, max_length=120)


class ClientItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    display_name: str
    legacy_client_id: str | None = None
    status: str
    created_at: datetime
    updated_at: datetime
    revoked_at: datetime | None = None


class PortalGrantCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user_id: str = Field(min_length=1, max_length=255)


class PortalGrantItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    client_id: UUID
    user_id: str
    status: str
    created_at: datetime
    revoked_at: datetime | None = None


class CaseClientLink(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: UUID
    client_id: UUID
    legacy_client_id: str | None = None
    portal_publication_status: str


_PROBLEM_RESPONSE_SCHEMA = {
    "content": {
        "application/problem+json": {
            "schema": {
                "type": "object",
                "additionalProperties": False,
                "required": ["type", "title", "status", "code", "detail", "request_id"],
                "properties": {
                    "type": {"type": "string", "format": "uri"},
                    "title": {"type": "string"},
                    "status": {"type": "integer"},
                    "code": {"type": "string"},
                    "detail": {"type": "string"},
                    "request_id": {"type": "string"},
                    "fields": {"type": "array", "items": {"type": "object"}},
                },
            }
        }
    }
}

_PORTAL_ERROR_RESPONSES = {
    code: {
        "description": "Problema HTTP sem detalhes internos; consulte request_id para suporte.",
        **_PROBLEM_RESPONSE_SCHEMA,
    }
    for code in (400, 401, 403, 404, 409, 422, 503)
}


def _active_clients(context: TenantContext) -> list[tuple[UUID, str]]:
    return context.connection.execute(
        """
        SELECT c.id, c.display_name
        FROM f103_clients AS c
        JOIN f104_portal_client_grants AS g
          ON g.tenant_id = c.tenant_id AND g.client_id = c.id
        WHERE c.tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
          AND c.status = 'active'
          AND g.user_id = current_setting('app.user_id', true)
          AND g.status = 'active'
        ORDER BY c.display_name, c.id
        """
    ).fetchall()


def _require_active_client(context: TenantContext, client_id: UUID) -> tuple[UUID, str]:
    row = context.connection.execute(
        """
        SELECT id, display_name
        FROM f103_clients
        WHERE tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
          AND id = %s AND status = 'active'
        """,
        (client_id,),
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Cliente não encontrado.")
    return row[0], str(row[1])


def _require_portal_clients(context: TenantContext) -> list[tuple[UUID, str]]:
    clients = _active_clients(context)
    if not clients:
        raise HTTPException(
            status_code=403,
            detail="A identidade autenticada não possui vínculo ativo com um cliente do Portal.",
        )
    return clients


def _process_scope_sql() -> str:
    return """
        FROM f102_cases AS c
        WHERE c.tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
          AND c.deleted_at IS NULL
          AND c.portal_publication_status = 'published'
          AND EXISTS (
              SELECT 1
              FROM f104_portal_client_grants AS g
              JOIN f103_clients AS cl
                ON cl.tenant_id = g.tenant_id AND cl.id = g.client_id
              WHERE g.tenant_id = c.tenant_id
                AND g.user_id = current_setting('app.user_id', true)
                AND g.client_id = c.client_uuid
                AND g.status = 'active'
                AND cl.status = 'active'
          )
    """


def _record_access_event(
    context: TenantContext,
    *,
    client_id: UUID,
    grant_id: UUID | None,
    action: str,
    metadata: dict[str, object] | None = None,
) -> None:
    context.connection.execute(
        """
        INSERT INTO f104_portal_access_events
            (id, tenant_id, client_id, grant_id, actor_user_id, action, metadata)
        VALUES (%s, %s, %s, %s, %s, %s, %s::jsonb)
        """,
        (
            uuid4(),
            context.tenant_id,
            client_id,
            grant_id,
            context.subject,
            action,
            json.dumps(metadata or {}, sort_keys=True),
        ),
    )


router = APIRouter(prefix="/api/v1/portal", tags=["portal"])


@router.get("/resumo", response_model=PortalSummary, responses=_PORTAL_ERROR_RESPONSES)
def get_portal_summary(context: PortalReadContext) -> PortalSummary:
    clients = _require_portal_clients(context)
    process_count = int(
        context.connection.execute("SELECT count(*) " + _process_scope_sql()).fetchone()[0]
    )
    display_name = clients[0][1] if len(clients) == 1 else f"{len(clients)} clientes"
    return PortalSummary(
        context=PortalContext(display_name=display_name),
        counts=PortalCounts(processes=process_count),
    )


@router.get("/processos", response_model=PortalProcessList, responses=_PORTAL_ERROR_RESPONSES)
def list_portal_processes(
    context: PortalReadContext,
    limit: int = Query(
        default=100,
        ge=1,
        le=100,
        description="Quantidade máxima de processos retornados nesta página.",
    ),
    offset: int = Query(
        default=0,
        ge=0,
        le=100_000,
        description="Quantidade de processos já percorridos a partir da ordenação estável.",
    ),
) -> PortalProcessList:
    _require_portal_clients(context)
    scope = _process_scope_sql()
    total = int(context.connection.execute("SELECT count(*) " + scope).fetchone()[0])
    rows = context.connection.execute(
        """
        SELECT c.id, c.title, c.process_number, c.court, c.court_branch,
               c.status, c.priority, c.created_at, c.updated_at
        """
        + scope
        + " ORDER BY c.updated_at DESC, c.id DESC LIMIT %s OFFSET %s",
        (limit, offset),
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


@router.post(
    "/clientes",
    response_model=ClientItem,
    status_code=status.HTTP_201_CREATED,
    responses=_PORTAL_ERROR_RESPONSES,
)
def provision_client(payload: ClientCreate, context: PortalManageContext) -> ClientItem:
    if payload.legacy_client_id:
        exists = context.connection.execute(
            "SELECT 1 FROM f103_clients WHERE tenant_id = %s AND legacy_client_id = %s",
            (context.tenant_id, payload.legacy_client_id),
        ).fetchone()
        if exists:
            raise HTTPException(status_code=409, detail="O identificador legado já está vinculado.")
    client_id = uuid4()
    try:
        row = context.connection.execute(
            """
            INSERT INTO f103_clients (id, tenant_id, display_name, legacy_client_id)
            VALUES (%s, %s, %s, %s)
            RETURNING id, display_name, legacy_client_id, status, created_at, updated_at, revoked_at
            """,
            (client_id, context.tenant_id, payload.display_name.strip(), payload.legacy_client_id),
        ).fetchone()
    except UniqueViolation as exc:
        raise HTTPException(
            status_code=409, detail="O identificador legado já está vinculado."
        ) from exc
    _record_access_event(context, client_id=client_id, grant_id=None, action="client.provisioned")
    return _client_item(row)


def _client_item(row: tuple[object, ...]) -> ClientItem:
    fields = (
        "id",
        "display_name",
        "legacy_client_id",
        "status",
        "created_at",
        "updated_at",
        "revoked_at",
    )
    return ClientItem.model_validate(dict(zip(fields, row, strict=True)))


def _grant_item(row: tuple[object, ...]) -> PortalGrantItem:
    fields = ("id", "client_id", "user_id", "status", "created_at", "revoked_at")
    return PortalGrantItem.model_validate(dict(zip(fields, row, strict=True)))


@router.get("/clientes", response_model=list[ClientItem], responses=_PORTAL_ERROR_RESPONSES)
def list_clients(context: PortalManageContext) -> list[ClientItem]:
    rows = context.connection.execute(
        """
        SELECT id, display_name, legacy_client_id, status, created_at, updated_at, revoked_at
        FROM f103_clients
        WHERE tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
        ORDER BY display_name, id
        """
    ).fetchall()
    return [_client_item(row) for row in rows]


@router.post(
    "/clientes/{client_id}/acessos",
    response_model=PortalGrantItem,
    status_code=status.HTTP_201_CREATED,
    responses=_PORTAL_ERROR_RESPONSES,
)
def provision_portal_access(
    client_id: UUID,
    payload: PortalGrantCreate,
    context: PortalManageContext,
) -> PortalGrantItem:
    _require_active_client(context, client_id)
    membership = context.connection.execute(
        """
        SELECT role FROM f102_memberships
        WHERE tenant_id = %s AND user_id = %s AND is_active = true
        """,
        (context.tenant_id, payload.user_id),
    ).fetchone()
    if membership is None or membership[0] != "leitor_cliente":
        raise HTTPException(status_code=422, detail="O usuário deve ser um leitor_cliente ativo.")
    existing = context.connection.execute(
        """
        SELECT id, status FROM f104_portal_client_grants
        WHERE tenant_id = %s AND client_id = %s AND user_id = %s
        """,
        (context.tenant_id, client_id, payload.user_id),
    ).fetchone()
    if existing is not None and existing[1] == "active":
        raise HTTPException(status_code=409, detail="O acesso já está ativo.")
    if existing is None:
        try:
            row = context.connection.execute(
                """
                INSERT INTO f104_portal_client_grants (id, tenant_id, client_id, user_id)
                VALUES (%s, %s, %s, %s)
                RETURNING id, client_id, user_id, status, created_at, revoked_at
                """,
                (uuid4(), context.tenant_id, client_id, payload.user_id),
            ).fetchone()
        except UniqueViolation as exc:
            raise HTTPException(status_code=409, detail="O acesso já está ativo.") from exc
        action = "portal_access.provisioned"
    else:
        row = context.connection.execute(
            """
            UPDATE f104_portal_client_grants
            SET status = 'active', revoked_at = NULL, revoked_by = NULL
            WHERE id = %s
            RETURNING id, client_id, user_id, status, created_at, revoked_at
            """,
            (existing[0],),
        ).fetchone()
        action = "portal_access.reprovisioned"
    assert row is not None
    _record_access_event(context, client_id=client_id, grant_id=row[0], action=action)
    return _grant_item(row)


@router.post(
    "/clientes/{client_id}/acessos/{user_id}/revogar",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    responses=_PORTAL_ERROR_RESPONSES,
)
def revoke_portal_access(client_id: UUID, user_id: str, context: PortalManageContext) -> None:
    _require_active_client(context, client_id)
    row = context.connection.execute(
        """
        UPDATE f104_portal_client_grants
        SET status = 'revoked', revoked_at = now(), revoked_by = %s
        WHERE tenant_id = %s AND client_id = %s AND user_id = %s AND status = 'active'
        RETURNING id
        """,
        (context.subject, context.tenant_id, client_id, user_id),
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Acesso ativo não encontrado.")
    _record_access_event(
        context, client_id=client_id, grant_id=row[0], action="portal_access.revoked"
    )


@router.post(
    "/clientes/{client_id}/revogar",
    response_model=ClientItem,
    responses=_PORTAL_ERROR_RESPONSES,
)
def revoke_client(client_id: UUID, context: PortalManageContext) -> ClientItem:
    client = context.connection.execute(
        """
        UPDATE f103_clients
        SET status = 'revoked', revoked_at = now(), revoked_by = %s, updated_at = now()
        WHERE tenant_id = %s AND id = %s AND status = 'active'
        RETURNING id, display_name, legacy_client_id, status, created_at, updated_at, revoked_at
        """,
        (context.subject, context.tenant_id, client_id),
    ).fetchone()
    if client is None:
        raise HTTPException(status_code=404, detail="Cliente ativo não encontrado.")
    grants = context.connection.execute(
        """
        UPDATE f104_portal_client_grants
        SET status = 'revoked', revoked_at = now(), revoked_by = %s
        WHERE tenant_id = %s AND client_id = %s AND status = 'active'
        RETURNING id
        """,
        (context.subject, context.tenant_id, client_id),
    ).fetchall()
    for (grant_id,) in grants:
        _record_access_event(
            context, client_id=client_id, grant_id=grant_id, action="portal_access.revoked"
        )
    _record_access_event(context, client_id=client_id, grant_id=None, action="client.revoked")
    return _client_item(client)


@router.post(
    "/clientes/{client_id}/processos/{case_id}/vincular",
    response_model=CaseClientLink,
    responses=_PORTAL_ERROR_RESPONSES,
)
def link_case_to_client(
    client_id: UUID, case_id: UUID, context: PortalManageContext
) -> CaseClientLink:
    client = _require_active_client(context, client_id)
    row = context.connection.execute(
        """
        UPDATE f102_cases
        SET client_uuid = %s, updated_at = now()
        WHERE tenant_id = %s AND id = %s AND deleted_at IS NULL
        RETURNING id, client_id, portal_publication_status
        """,
        (client_id, context.tenant_id, case_id),
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Processo não encontrado.")
    return CaseClientLink(
        case_id=row[0],
        client_id=client[0],
        legacy_client_id=row[1],
        portal_publication_status=row[2],
    )
