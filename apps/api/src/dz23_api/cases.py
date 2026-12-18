from __future__ import annotations

from datetime import datetime
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import APIRouter, Query
from pydantic import BaseModel, ConfigDict, Field

from .tenant_context import CasesReadContext, CasesWriteContext


class Relation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    name: str | None = None
    full_name: str | None = None


class CaseItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    title: str
    process_number: str | None = None
    court: str | None = None
    court_branch: str | None = None
    status: str
    priority: str | None = None
    created_at: datetime
    client_id: str | None = None
    value: int | None = None
    client: Relation | None = None
    responsible: Relation | None = None
    class_: Relation | None = Field(default=None, serialization_alias="class")
    subject: Relation | None = None


class CaseDetail(CaseItem):
    description: str | None = None
    area: str | None = None
    updated_at: datetime | None = None


class CaseList(BaseModel):
    items: list[CaseItem]
    total: int


class CaseCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=240)
    process_number: str | None = Field(default=None, max_length=80)
    court: str | None = Field(default=None, max_length=120)
    court_branch: str | None = Field(default=None, max_length=160)
    status: str = Field(default="active", min_length=1, max_length=40)
    priority: str | None = Field(default=None, max_length=40)
    client_id: str | None = Field(default=None, max_length=120)
    responsible_user_id: str | None = Field(default=None, max_length=120)
    value: int | None = Field(default=None, ge=0)
    description: str | None = Field(default=None, max_length=20_000)
    area: str | None = Field(default=None, max_length=120)


class Responsible(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    full_name: str


router = APIRouter(prefix="/api/v1", tags=["casos"])


def _relation(
    row: tuple[object, ...], *, id_index: int, name_index: int | None = None
) -> Relation | None:
    identifier = row[id_index]
    if identifier is None:
        return None
    values: dict[str, str | None] = {"id": str(identifier)}
    if name_index is not None:
        values["full_name"] = str(row[name_index]) if row[name_index] is not None else None
    return Relation.model_validate(values)


def _case_from_row(row: tuple[object, ...], *, detail: bool = False) -> CaseItem | CaseDetail:
    base = {
        "id": row[0],
        "title": row[1],
        "process_number": row[2],
        "court": row[3],
        "court_branch": row[4],
        "status": row[5],
        "priority": row[6],
        "created_at": row[7],
        "client_id": row[8],
        "value": row[9],
        "client": None,
        "responsible": _relation(row, id_index=10, name_index=11),
        "class_": None,
        "subject": None,
    }
    if detail:
        base.update({"description": row[12], "area": row[13], "updated_at": row[14]})
        return CaseDetail.model_validate(base)
    return CaseItem.model_validate(base)


def _case_select(*, detail: bool = False) -> str:
    extra = ", c.description, c.area, c.updated_at" if detail else ""
    return f"""
        SELECT c.id, c.title, c.process_number, c.court, c.court_branch,
               c.status, c.priority, c.created_at, c.client_id, c.value_cents,
               m.user_id, m.display_name{extra}
        FROM f102_cases AS c
        LEFT JOIN f102_memberships AS m
          ON m.tenant_id = c.tenant_id
         AND m.user_id = c.responsible_user_id
         AND m.is_active = true
        WHERE c.tenant_id = current_setting('app.tenant_id', true)::uuid
          AND c.deleted_at IS NULL
    """


def _filters(
    *,
    q: str | None,
    status: str | None,
    priority: str | None,
    responsible_id: str | None,
    court: str | None,
) -> tuple[str, list[str]]:
    clauses: list[str] = []
    params: list[str] = []
    if q:
        clauses.append("(c.title ILIKE %s OR c.process_number ILIKE %s)")
        pattern = f"%{q}%"
        params.extend([pattern, pattern])
    if status:
        clauses.append("c.status = %s")
        params.append(status)
    if priority:
        clauses.append("c.priority = %s")
        params.append(priority)
    if responsible_id:
        clauses.append("c.responsible_user_id = %s")
        params.append(responsible_id)
    if court:
        clauses.append("c.court = %s")
        params.append(court)
    suffix = f" AND {' AND '.join(clauses)}" if clauses else ""
    return suffix, params


@router.get("/casos", response_model=CaseList)
def list_cases(
    context: CasesReadContext,
    q: Annotated[str | None, Query(max_length=120)] = None,
    status: Annotated[str | None, Query(max_length=40)] = None,
    priority: Annotated[str | None, Query(max_length=40)] = None,
    responsible_id: Annotated[str | None, Query(max_length=120)] = None,
    court: Annotated[str | None, Query(max_length=120)] = None,
) -> CaseList:
    suffix, params = _filters(
        q=q, status=status, priority=priority, responsible_id=responsible_id, court=court
    )
    total = context.connection.execute(
        "SELECT count(*) FROM f102_cases AS c "
        "WHERE c.tenant_id = current_setting('app.tenant_id', true)::uuid "
        f"AND c.deleted_at IS NULL{suffix}",
        params,
    ).fetchone()[0]
    rows = context.connection.execute(
        _case_select() + suffix + " ORDER BY c.created_at DESC, c.id DESC LIMIT 100",
        params,
    ).fetchall()
    return CaseList(items=[_case_from_row(row) for row in rows], total=int(total))


@router.get("/casos/{case_id}", response_model=CaseDetail)
def get_case(case_id: UUID, context: CasesReadContext) -> CaseDetail:
    row = context.connection.execute(
        _case_select(detail=True) + " AND c.id = %s",
        (case_id,),
    ).fetchone()
    if row is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso não encontrado.")
    return _case_from_row(row, detail=True)  # type: ignore[return-value]


@router.post("/casos", response_model=CaseDetail, status_code=201)
def create_case(payload: CaseCreate, context: CasesWriteContext) -> CaseDetail:
    if payload.responsible_user_id:
        responsible = context.connection.execute(
            """
            SELECT 1 FROM f102_memberships
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
              AND user_id = %s AND is_active = true
            """,
            (payload.responsible_user_id,),
        ).fetchone()
        if responsible is None:
            from fastapi import HTTPException

            raise HTTPException(status_code=422, detail="Responsável não pertence à empresa.")

    case_id = uuid4()
    context.connection.execute(
        """
        INSERT INTO f102_cases (
            id, tenant_id, title, process_number, court, court_branch, status,
            priority, client_id, responsible_user_id, value_cents, description, area
        ) VALUES (
            %s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s
        )
        """,
        (
            case_id,
            payload.title,
            payload.process_number,
            payload.court,
            payload.court_branch,
            payload.status,
            payload.priority,
            payload.client_id,
            payload.responsible_user_id,
            payload.value,
            payload.description,
            payload.area,
        ),
    )
    row = context.connection.execute(
        _case_select(detail=True) + " AND c.id = %s", (case_id,)
    ).fetchone()
    assert row is not None
    return _case_from_row(row, detail=True)  # type: ignore[return-value]


@router.get("/usuarios/responsaveis", response_model=list[Responsible])
def list_responsibles(context: CasesReadContext) -> list[Responsible]:
    rows = context.connection.execute(
        """
        SELECT user_id, display_name
        FROM f102_memberships
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
          AND is_active = true
        ORDER BY display_name, user_id
        LIMIT 100
        """
    ).fetchall()
    return [Responsible(id=str(row[0]), full_name=str(row[1])) for row in rows]
