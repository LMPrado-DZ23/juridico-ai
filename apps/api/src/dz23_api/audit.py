from datetime import UTC, date
from typing import Annotated

from fastapi import APIRouter, Query

from .tenant_context import AuditReadContext

router = APIRouter(prefix="/api/v1/auditoria", tags=["auditoria"])


@router.get("/trilha")
def audit_trail(
    context: AuditReadContext,
    page: Annotated[int, Query(ge=1, le=10000)] = 1,
    ator: Annotated[str | None, Query(max_length=200)] = None,
    acao: Annotated[str | None, Query(max_length=80)] = None,
    recurso: Annotated[str | None, Query(max_length=100)] = None,
    de: date | None = None,
    ate: date | None = None,
):
    # A trilha expõe somente metadados do evento, sem os estados dos autos.
    where = """tenant_id = %s
        AND (%s::text IS NULL OR actor_user_id = %s)
        AND (%s::text IS NULL OR action = %s)
        AND (%s::text IS NULL OR case_id::text = %s)
        AND (%s::date IS NULL OR created_at >= %s::date)
        AND (%s::date IS NULL OR created_at < %s::date + interval '1 day')"""
    params = (context.tenant_id, ator, ator, acao, acao, recurso, recurso, de, de, ate, ate)
    total = context.connection.execute(
        f"SELECT count(*) FROM f102_case_audit_events WHERE {where}", params
    ).fetchone()[0]
    rows = context.connection.execute(
        f"""SELECT id, created_at, actor_user_id, action, case_id, event_hash
            FROM f102_case_audit_events WHERE {where}
            ORDER BY created_at DESC, id DESC LIMIT 50 OFFSET %s""",
        (*params, (page - 1) * 50),
    ).fetchall()
    return {
        "events": [
            {
                "id": str(row[0]),
                "occurred_at": row[1].astimezone(UTC).isoformat().replace("+00:00", "Z"),
                "actor": row[2],
                "action": row[3],
                "resource": str(row[4]),
                "hash": row[5],
                "authorized_version": None,
                "previous_hash": None,
                "signed": False,
                "anchored": False,
            }
            for row in rows
        ],
        "total": total,
        "page": page,
    }
