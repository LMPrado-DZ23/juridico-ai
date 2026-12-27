from __future__ import annotations

import hashlib
import json
from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, field_validator

from .tenant_context import CasesReadContext, CasesWriteContext, TenantContext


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
    class_id: str | None = None
    subject_id: str | None = None
    responsible_user_id: str | None = None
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


class CaseSearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    term: str = Field(min_length=3, max_length=120, pattern=r"^[^\x00-\x1f\x7f]+$")
    limit: int = Field(default=8, ge=1, le=100, strict=True)


class CaseSearchItem(BaseModel):
    id: UUID
    title: str
    process_number: str | None


class CaseSearchResponse(BaseModel):
    items: list[CaseSearchItem]
    total: int


class ConfirmedDeadlineCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    due_date: date
    confirmed: Literal[True]

    @field_validator("confirmed", mode="before")
    @classmethod
    def explicit_confirmation(cls, value):
        if value is not True:
            raise ValueError("A confirmação explícita é obrigatória.")
        return value

    @field_validator("due_date", mode="before")
    @classmethod
    def civil_date(cls, value):
        if not isinstance(value, str) or len(value) != 10:
            raise ValueError("Informe uma data civil YYYY-MM-DD.")
        try:
            parsed = date.fromisoformat(value)
        except ValueError:
            raise ValueError("Informe uma data civil válida.") from None
        if parsed.isoformat() != value:
            raise ValueError("Informe uma data civil YYYY-MM-DD.")
        return parsed


class ConfirmedDeadlineItem(BaseModel):
    id: UUID
    due_date: date
    confirmed_at: datetime
    revoked_at: datetime | None


class ConfirmedDeadlinePage(BaseModel):
    items: list[ConfirmedDeadlineItem]
    total: int
    can_confirm: bool


class PortalPublicationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["not_published", "published", "revoked"]


class PortalPublicationResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: UUID
    client_uuid: UUID | None = None
    status: Literal["not_published", "published", "revoked"]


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


class CaseCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=240)
    process_number: str | None = Field(default=None, max_length=80)
    court: str | None = Field(default=None, max_length=120)
    court_branch: str | None = Field(default=None, max_length=160)
    status: str = Field(default="active", min_length=1, max_length=40)
    priority: str | None = Field(default=None, max_length=40)
    client_id: str | None = Field(default=None, max_length=120)
    class_id: str | None = Field(default=None, max_length=120)
    subject_id: str | None = Field(default=None, max_length=120)
    responsible_user_id: str | None = Field(default=None, max_length=120)
    value: int | None = Field(default=None, ge=0)
    description: str | None = Field(default=None, max_length=20_000)
    area: str | None = Field(default=None, max_length=120)


class CaseUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=1, max_length=240)
    process_number: str | None = Field(default=None, max_length=80)
    court: str | None = Field(default=None, max_length=120)
    court_branch: str | None = Field(default=None, max_length=160)
    status: str | None = Field(default=None, min_length=1, max_length=40)
    priority: str | None = Field(default=None, max_length=40)
    client_id: str | None = Field(default=None, max_length=120)
    class_id: str | None = Field(default=None, max_length=120)
    subject_id: str | None = Field(default=None, max_length=120)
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
        "class_id": row[12] if not detail else row[15],
        "subject_id": row[13] if not detail else row[16],
        "responsible_user_id": row[14] if not detail else row[17],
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
    extra = (
        ", c.description, c.area, c.updated_at, c.class_id, c.subject_id, c.responsible_user_id"
        if detail
        else ", c.class_id, c.subject_id, c.responsible_user_id"
    )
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


def _audit_state(connection, case_id: UUID) -> dict[str, object] | None:
    row = connection.execute(
        """
        SELECT title, process_number, court, court_branch, status, priority,
               client_id, class_id, subject_id, responsible_user_id, value_cents,
               description, area, deleted_at, updated_at
        FROM f102_cases WHERE id = %s
        """,
        (case_id,),
    ).fetchone()
    if row is None:
        return None
    keys = (
        "title",
        "process_number",
        "court",
        "court_branch",
        "status",
        "priority",
        "client_id",
        "class_id",
        "subject_id",
        "responsible_user_id",
        "value_cents",
        "description",
        "area",
        "deleted_at",
        "updated_at",
    )
    return {key: value for key, value in zip(keys, row, strict=True)}


def _record_audit(
    context: TenantContext,
    *,
    case_id: UUID,
    action: str,
    before_state: dict[str, object] | None,
    after_state: dict[str, object] | None,
) -> None:
    canonical = json.dumps(
        {
            "action": action,
            "actor_user_id": context.subject,
            "after_state": after_state,
            "before_state": before_state,
            "case_id": str(case_id),
            "tenant_id": str(context.tenant_id),
        },
        default=str,
        sort_keys=True,
        separators=(",", ":"),
    )
    event_hash = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    context.connection.execute(
        """
        INSERT INTO f102_case_audit_events (
            id, tenant_id, case_id, actor_user_id, action,
            before_state, after_state, event_hash
        ) VALUES (%s, %s, %s, %s, %s, %s::jsonb, %s::jsonb, %s)
        """,
        (
            uuid4(),
            context.tenant_id,
            case_id,
            context.subject,
            action,
            json.dumps(before_state, default=str) if before_state is not None else None,
            json.dumps(after_state, default=str) if after_state is not None else None,
            event_hash,
        ),
    )


def _filters(
    *,
    q: str | None,
    status: str | None,
    priority: str | None,
    responsible_id: str | None,
    court: str | None,
    subject: str | None,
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
    if subject:
        clauses.append("c.subject_id = %s")
        params.append(subject)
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
    subject: Annotated[str | None, Query(max_length=120)] = None,
    prazo_confirmado_de: Annotated[str | None, Query(max_length=10)] = None,
    prazo_confirmado_ate: Annotated[str | None, Query(max_length=10)] = None,
) -> CaseList:
    suffix, params = _filters(
        q=q,
        status=status,
        priority=priority,
        responsible_id=responsible_id,
        court=court,
        subject=subject,
    )
    bounds = (prazo_confirmado_de, prazo_confirmado_ate)
    for bound in bounds:
        if bound is not None:
            try:
                if date.fromisoformat(bound).isoformat() != bound:
                    raise ValueError
            except ValueError:
                raise HTTPException(400, "Data civil inválida.") from None
    if all(bounds) and prazo_confirmado_de > prazo_confirmado_ate:
        raise HTTPException(400, "Intervalo de prazo inválido.")
    if any(bounds):
        conditions = [
            "d.tenant_id = c.tenant_id",
            "d.case_id = c.id",
            "d.revoked_at IS NULL",
        ]
        for bound, operator in zip(bounds, (">=", "<="), strict=True):
            if bound is not None:
                conditions.append(f"d.due_date {operator} %s::date")
                params.append(bound)
        suffix += (
            " AND EXISTS (SELECT 1 FROM f017_case_confirmed_deadlines d WHERE "
            + " AND ".join(conditions)
            + ")"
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


@router.post("/casos/busca", response_model=CaseSearchResponse)
def search_cases(body: CaseSearchRequest, context: CasesReadContext) -> CaseSearchResponse:
    # Busca literal, limitada à empresa resolvida no servidor. O termo fica no corpo.
    predicate = (
        " FROM f102_cases AS c "
        "WHERE c.tenant_id = current_setting('app.tenant_id', true)::uuid "
        "AND c.deleted_at IS NULL "
        "AND (strpos(lower(c.title), lower(%s)) > 0 "
        "OR strpos(lower(coalesce(c.process_number, '')), lower(%s)) > 0)"
    )
    params = (body.term, body.term)
    rows = context.connection.execute(
        "SELECT count(*) OVER (), c.id, c.title, c.process_number"
        + predicate
        + " ORDER BY c.created_at DESC, c.id DESC LIMIT %s",
        (*params, body.limit),
    ).fetchall()
    return CaseSearchResponse(
        items=[CaseSearchItem(id=row[1], title=row[2], process_number=row[3]) for row in rows],
        total=int(rows[0][0]) if rows else 0,
    )


def _require_deadline_author(context: TenantContext) -> None:
    if context.role != "advogado":
        raise HTTPException(403, "A confirmação exige o papel de advogado.")


def _deadline_item(row) -> ConfirmedDeadlineItem:
    return ConfirmedDeadlineItem(id=row[0], due_date=row[1], confirmed_at=row[2], revoked_at=row[4])


def _deadline_row(context: TenantContext, case_id: UUID, deadline_id: UUID):
    return context.connection.execute(
        "SELECT d.id, d.due_date, d.confirmed_at, d.confirmed_by, d.revoked_at "
        "FROM f017_case_confirmed_deadlines d JOIN f102_cases c "
        "ON c.tenant_id = d.tenant_id AND c.id = d.case_id "
        "WHERE d.tenant_id = %s AND d.case_id = %s AND d.id = %s AND c.deleted_at IS NULL",
        (context.tenant_id, case_id, deadline_id),
    ).fetchone()


@router.get("/casos/{case_id}/prazos-confirmados", response_model=ConfirmedDeadlinePage)
def list_confirmed_deadlines(
    case_id: UUID, context: CasesReadContext, offset: Annotated[int, Query(ge=0, le=100000)] = 0
):
    predicate = (
        " FROM f017_case_confirmed_deadlines d JOIN f102_cases c "
        "ON c.tenant_id = d.tenant_id AND c.id = d.case_id "
        "WHERE d.tenant_id = %s AND d.case_id = %s AND c.deleted_at IS NULL "
        "AND d.revoked_at IS NULL"
    )
    rows = context.connection.execute(
        "WITH matching AS MATERIALIZED (SELECT d.id, d.due_date, d.confirmed_at, "
        "d.confirmed_by, d.revoked_at " + predicate + "), "
        "page AS (SELECT * FROM matching ORDER BY due_date, id LIMIT 100 OFFSET %s) "
        "SELECT page.*, totals.total FROM (SELECT count(*) AS total FROM matching) totals "
        "LEFT JOIN page ON true ORDER BY page.due_date, page.id",
        (context.tenant_id, case_id, offset),
    ).fetchall()
    return ConfirmedDeadlinePage(
        items=[_deadline_item(row) for row in rows if row[0] is not None],
        total=int(rows[0][5]),
        can_confirm=context.role == "advogado" and "casos:write" in context.scopes,
    )


@router.post("/casos/{case_id}/prazos-confirmados", response_model=ConfirmedDeadlineItem)
def confirm_deadline(case_id: UUID, body: ConfirmedDeadlineCreate, context: CasesWriteContext):
    _require_deadline_author(context)
    case = context.connection.execute(
        "SELECT id FROM f102_cases WHERE tenant_id = %s AND id = %s "
        "AND deleted_at IS NULL FOR SHARE",
        (context.tenant_id, case_id),
    ).fetchone()
    if case is None:
        raise HTTPException(404, "Caso não encontrado.")
    inserted = context.connection.execute(
        "INSERT INTO f017_case_confirmed_deadlines "
        "(id, tenant_id, case_id, due_date, confirmed_by) VALUES (%s, %s, %s, %s, %s) "
        "ON CONFLICT (id) DO NOTHING RETURNING id",
        (body.id, context.tenant_id, case_id, body.due_date, context.subject),
    ).fetchone()
    row = _deadline_row(context, case_id, body.id)
    if row is None or row[1] != body.due_date or row[3] != context.subject or row[4] is not None:
        raise HTTPException(409, "Identificador de confirmação indisponível.")
    if inserted:
        _record_audit(
            context,
            case_id=case_id,
            action="deadline.confirmed",
            before_state=None,
            after_state={"id": str(body.id), "due_date": body.due_date.isoformat()},
        )
    return _deadline_item(row)


@router.delete(
    "/casos/{case_id}/prazos-confirmados/{deadline_id}", response_model=ConfirmedDeadlineItem
)
def revoke_deadline(case_id: UUID, deadline_id: UUID, context: CasesWriteContext):
    _require_deadline_author(context)
    case = context.connection.execute(
        "SELECT id FROM f102_cases WHERE tenant_id = %s AND id = %s "
        "AND deleted_at IS NULL FOR SHARE",
        (context.tenant_id, case_id),
    ).fetchone()
    if case is None:
        raise HTTPException(404, "Caso não encontrado.")
    row = _deadline_row(context, case_id, deadline_id)
    if row is None:
        raise HTTPException(404, "Prazo não encontrado.")
    updated = context.connection.execute(
        "UPDATE f017_case_confirmed_deadlines SET revoked_at = now(), revoked_by = %s "
        "WHERE tenant_id = %s AND case_id = %s AND id = %s AND revoked_at IS NULL "
        "RETURNING id, due_date, confirmed_at, confirmed_by, revoked_at",
        (context.subject, context.tenant_id, case_id, deadline_id),
    ).fetchone()
    if updated:
        _record_audit(
            context,
            case_id=case_id,
            action="deadline.revoked",
            before_state={"id": str(deadline_id), "due_date": row[1].isoformat()},
            after_state={"revoked": True},
        )
    return _deadline_item(updated or _deadline_row(context, case_id, deadline_id))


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
    if payload.status.strip().lower() == "archived":
        from fastapi import HTTPException

        raise HTTPException(
            status_code=422,
            detail="Use o endpoint de arquivamento para criar a transição arquivada.",
        )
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
            priority, client_id, class_id, subject_id, responsible_user_id,
            value_cents, description, area
        ) VALUES (
            %s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s, %s, %s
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
            payload.class_id,
            payload.subject_id,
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
    _record_audit(
        context,
        case_id=case_id,
        action="case.created",
        before_state=None,
        after_state=_audit_state(context.connection, case_id),
    )
    return _case_from_row(row, detail=True)  # type: ignore[return-value]


@router.patch("/casos/{case_id}", response_model=CaseDetail)
def update_case(case_id: UUID, payload: CaseUpdate, context: CasesWriteContext) -> CaseDetail:
    values = payload.model_dump(exclude_unset=True)
    if isinstance(values.get("status"), str) and values["status"].strip().lower() == "archived":
        from fastapi import HTTPException

        raise HTTPException(
            status_code=422,
            detail="Use o endpoint de arquivamento para alterar o estado arquivado.",
        )
    if not values:
        row = context.connection.execute(
            _case_select(detail=True) + " AND c.id = %s", (case_id,)
        ).fetchone()
        if row is None:
            from fastapi import HTTPException

            raise HTTPException(status_code=404, detail="Caso não encontrado.")
        return _case_from_row(row, detail=True)  # type: ignore[return-value]

    before_state = _audit_state(context.connection, case_id)
    if before_state is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso não encontrado.")

    if "responsible_user_id" in values and values["responsible_user_id"]:
        responsible = context.connection.execute(
            """
            SELECT 1 FROM f102_memberships
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
              AND user_id = %s AND is_active = true
            """,
            (values["responsible_user_id"],),
        ).fetchone()
        if responsible is None:
            from fastapi import HTTPException

            raise HTTPException(status_code=422, detail="Responsável não pertence à empresa.")

    column_map = {
        "title": "title",
        "process_number": "process_number",
        "court": "court",
        "court_branch": "court_branch",
        "status": "status",
        "priority": "priority",
        "client_id": "client_id",
        "class_id": "class_id",
        "subject_id": "subject_id",
        "responsible_user_id": "responsible_user_id",
        "value": "value_cents",
        "description": "description",
        "area": "area",
    }
    assignments = [f"{column_map[key]} = %s" for key in values]
    params = [values[key] for key in values]
    params.append(case_id)
    row = context.connection.execute(
        "UPDATE f102_cases SET "
        + ", ".join(assignments)
        + ", updated_at = now() WHERE id = %s AND deleted_at IS NULL RETURNING id",
        params,
    ).fetchone()
    if row is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso não encontrado.")
    updated = context.connection.execute(
        _case_select(detail=True) + " AND c.id = %s", (case_id,)
    ).fetchone()
    assert updated is not None
    _record_audit(
        context,
        case_id=case_id,
        action="case.updated",
        before_state=before_state,
        after_state=_audit_state(context.connection, case_id),
    )
    return _case_from_row(updated, detail=True)  # type: ignore[return-value]


@router.post("/casos/{case_id}/arquivar", status_code=204, response_model=None)
def archive_case(case_id: UUID, context: CasesWriteContext) -> None:
    before_state = _audit_state(context.connection, case_id)
    if before_state is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso não encontrado.")
    row = context.connection.execute(
        """
        UPDATE f102_cases
        SET status = 'archived', deleted_at = now(), updated_at = now()
        WHERE id = %s AND deleted_at IS NULL
        RETURNING id
        """,
        (case_id,),
    ).fetchone()
    if row is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso não encontrado.")
    _record_audit(
        context,
        case_id=case_id,
        action="case.archived",
        before_state=before_state,
        after_state=_audit_state(context.connection, case_id),
    )


@router.post(
    "/casos/{case_id}/portal-publicacao",
    response_model=PortalPublicationResponse,
    responses=_PORTAL_ERROR_RESPONSES,
)
def set_portal_publication(
    case_id: UUID,
    payload: PortalPublicationRequest,
    context: CasesWriteContext,
) -> PortalPublicationResponse:
    current = context.connection.execute(
        """
        SELECT client_uuid, portal_publication_status, deleted_at
        FROM f102_cases
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid AND id = %s
        """,
        (case_id,),
    ).fetchone()
    if current is None:
        raise HTTPException(status_code=404, detail="Caso não encontrado.")
    client_uuid, current_status, deleted_at = current
    if payload.status == "published":
        if client_uuid is None:
            raise HTTPException(
                status_code=422,
                detail="Associe o processo a um cliente canônico antes de publicar.",
            )
        if deleted_at is not None:
            raise HTTPException(
                status_code=422, detail="Processo arquivado não pode ser publicado."
            )
        client = context.connection.execute(
            """
            SELECT 1 FROM f103_clients
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
              AND id = %s AND status = 'active'
            """,
            (client_uuid,),
        ).fetchone()
        if client is None:
            raise HTTPException(status_code=422, detail="O cliente canônico não está ativo.")
        context.connection.execute(
            """
            UPDATE f102_cases
            SET portal_publication_status = 'published',
                portal_published_at = now(), portal_published_by = %s,
                portal_revoked_at = NULL, portal_revoked_by = NULL,
                updated_at = now()
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid AND id = %s
            """,
            (context.subject, case_id),
        )
        action = "case.portal_published"
    elif payload.status == "revoked":
        if current_status != "published":
            raise HTTPException(
                status_code=422, detail="Somente um processo publicado pode ser revogado."
            )
        context.connection.execute(
            """
            UPDATE f102_cases
            SET portal_publication_status = 'revoked',
                portal_revoked_at = now(), portal_revoked_by = %s,
                updated_at = now()
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid AND id = %s
            """,
            (context.subject, case_id),
        )
        action = "case.portal_publication_revoked"
    else:
        context.connection.execute(
            """
            UPDATE f102_cases
            SET portal_publication_status = 'not_published',
                portal_published_at = NULL, portal_published_by = NULL,
                portal_revoked_at = NULL, portal_revoked_by = NULL,
                updated_at = now()
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid AND id = %s
            """,
            (case_id,),
        )
        action = "case.portal_unpublished"
    _record_audit(
        context,
        case_id=case_id,
        action=action,
        before_state=None,
        after_state={"portal_publication_status": payload.status, "client_uuid": client_uuid},
    )
    return PortalPublicationResponse(
        case_id=case_id, client_uuid=client_uuid, status=payload.status
    )


@router.post("/casos/{case_id}/reativar", response_model=CaseDetail)
def reactivate_case(case_id: UUID, context: CasesWriteContext) -> CaseDetail:
    before_state = _audit_state(context.connection, case_id)
    if before_state is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso arquivado não encontrado.")
    row = context.connection.execute(
        """
        UPDATE f102_cases
        SET status = 'active', deleted_at = NULL, updated_at = now()
        WHERE id = %s AND deleted_at IS NOT NULL
        RETURNING id
        """,
        (case_id,),
    ).fetchone()
    if row is None:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Caso arquivado não encontrado.")
    updated = context.connection.execute(
        _case_select(detail=True) + " AND c.id = %s", (case_id,)
    ).fetchone()
    assert updated is not None
    _record_audit(
        context,
        case_id=case_id,
        action="case.reactivated",
        before_state=before_state,
        after_state=_audit_state(context.connection, case_id),
    )
    return _case_from_row(updated, detail=True)  # type: ignore[return-value]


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
