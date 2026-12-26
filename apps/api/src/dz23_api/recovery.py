from __future__ import annotations

import hashlib
import hmac
import secrets
from typing import Annotated, Literal
from uuid import UUID, uuid4

import psycopg
from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, ConfigDict, Field
from starlette.responses import JSONResponse

from .auth import Principal, get_principal
from .config import Settings, get_settings
from .database import get_connection
from .errors import ProblemHTTPError, problem_response
from .step_up import RecentTotpPrincipal

router = APIRouter(prefix="/api/v1/seguranca", tags=["segurança"])
Connection = Annotated[psycopg.Connection, Depends(get_connection)]
Config = Annotated[Settings, Depends(get_settings)]
Authenticated = Annotated[Principal, Depends(get_principal)]


class RecoveryInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    codigo: str = Field(min_length=32, max_length=32, pattern=r"^[0-9A-Fa-f]{32}$", repr=False)


class RecoveryCodes(BaseModel):
    codigos: list[str] = Field(repr=False)


class RecoveryRequest(BaseModel):
    id: UUID
    status: Literal["pendente"] = "pendente"


class RecoveryStatus(BaseModel):
    id: UUID
    status: Literal["pendente", "concluida", "rejeitada", "expirada", "encerrada"]


def _digest(settings: Settings, subject: str, code: str) -> str:
    assert settings.recovery_codes_pepper is not None
    key = settings.recovery_codes_pepper.get_secret_value().encode()
    message = f"dz23-recovery-v1:{UUID(subject)}:{code.upper()}".encode()
    return hmac.new(key, message, hashlib.sha256).hexdigest()


def _require_enabled(request: Request, settings: Settings) -> None:
    if not settings.recovery_codes_enabled or settings.recovery_codes_pepper is None:
        raise ProblemHTTPError(
            problem_response(
                request,
                status=503,
                code="recovery_unavailable",
                title="Recuperação indisponível",
                detail="A recuperação por códigos não está habilitada.",
            )
        )


def _lock_subject(connection: psycopg.Connection, subject: str) -> None:
    subject = str(UUID(subject))
    connection.execute("SELECT set_config('app.user_id', %s, true)", (subject,))
    connection.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))", (subject,))


@router.post("/codigos-recuperacao", response_model=RecoveryCodes)
def issue_codes(
    request: Request,
    principal: RecentTotpPrincipal,
    connection: Connection,
    settings: Config,
) -> RecoveryCodes:
    _require_enabled(request, settings)
    _lock_subject(connection, principal.subject)
    pending = connection.execute(
        "SELECT 1 FROM security_recovery_requests WHERE subject = %s AND status = 'pendente'",
        (principal.subject,),
    ).fetchone()
    if pending:
        raise ProblemHTTPError(
            problem_response(
                request,
                status=409,
                code="recovery_pending",
                title="Recuperação pendente",
                detail="A solicitação pendente precisa ser encerrada pelo suporte.",
            )
        )
    connection.execute(
        "UPDATE security_recovery_codes SET invalidated_at = now() "
        "WHERE subject = %s AND used_at IS NULL AND invalidated_at IS NULL",
        (principal.subject,),
    )
    codes = [secrets.token_hex(16).upper() for _ in range(10)]
    for code in codes:
        connection.execute(
            "INSERT INTO security_recovery_codes (id, subject, digest, expires_at) "
            "VALUES (%s, %s, %s, now() + interval '90 days')",
            (uuid4(), principal.subject, _digest(settings, principal.subject, code)),
        )
    connection.commit()
    return RecoveryCodes(codigos=codes)


@router.post("/solicitacoes-recuperacao", response_model=RecoveryRequest, status_code=202)
def request_recovery(
    payload: RecoveryInput,
    request: Request,
    principal: Authenticated,
    connection: Connection,
    settings: Config,
) -> RecoveryRequest | JSONResponse:
    _require_enabled(request, settings)
    if principal.supabase_aal != "aal1":
        raise ProblemHTTPError(
            problem_response(
                request,
                status=403,
                code="recovery_session_required",
                title="Sessão inadequada",
                detail="Entre novamente com o primeiro fator para solicitar recuperação.",
            )
        )
    _lock_subject(connection, principal.subject)
    row = connection.execute(
        "SELECT attempts, window_start > now() - interval '15 minutes' "
        "FROM security_recovery_attempts WHERE subject = %s",
        (principal.subject,),
    ).fetchone()
    attempts = row[0] if row and row[1] else 0
    if attempts >= 5:
        return problem_response(
            request,
            status=429,
            code="recovery_rate_limited",
            title="Limite atingido",
            detail="Aguarde antes de tentar novamente.",
        )
    connection.execute(
        "INSERT INTO security_recovery_attempts (subject, window_start, attempts) "
        "VALUES (%s, now(), %s) ON CONFLICT (subject) DO UPDATE "
        "SET window_start = CASE WHEN %s THEN security_recovery_attempts.window_start "
        "ELSE now() END, attempts = EXCLUDED.attempts",
        (principal.subject, attempts + 1, bool(row and row[1])),
    )
    pending = connection.execute(
        "SELECT 1 FROM security_recovery_requests WHERE subject = %s AND status = 'pendente'",
        (principal.subject,),
    ).fetchone()
    code = (
        None
        if pending
        else connection.execute(
            "UPDATE security_recovery_codes SET used_at = now() WHERE subject = %s AND digest = %s "
            "AND used_at IS NULL AND invalidated_at IS NULL AND expires_at > now() RETURNING id",
            (principal.subject, _digest(settings, principal.subject, payload.codigo)),
        ).fetchone()
    )
    if code is None:
        connection.commit()  # A tentativa inválida também deve persistir.
        return problem_response(
            request,
            status=400,
            code="recovery_code_rejected",
            title="Código recusado",
            detail="O código não pôde ser utilizado.",
        )
    request_id = uuid4()
    connection.execute(
        "UPDATE security_recovery_codes SET invalidated_at = now() "
        "WHERE subject = %s AND used_at IS NULL AND invalidated_at IS NULL",
        (principal.subject,),
    )
    connection.execute(
        "INSERT INTO security_recovery_requests (id, subject, code_id) VALUES (%s, %s, %s)",
        (request_id, principal.subject, code[0]),
    )
    connection.execute(
        "INSERT INTO security_recovery_events (id, request_id, subject, event, actor) "
        "VALUES (%s, %s, %s, 'pendente', 'sistema')",
        (uuid4(), request_id, principal.subject),
    )
    connection.commit()
    return RecoveryRequest(id=request_id)


@router.get("/solicitacoes-recuperacao/{request_id}", response_model=RecoveryStatus)
def recovery_status(
    request_id: UUID,
    request: Request,
    principal: Authenticated,
    connection: Connection,
    settings: Config,
) -> RecoveryStatus:
    _require_enabled(request, settings)
    if principal.supabase_aal not in {"aal1", "aal2"}:
        raise ProblemHTTPError(
            problem_response(
                request,
                status=403,
                code="recovery_session_required",
                title="Sessão inadequada",
                detail="Uma sessão autenticada é necessária.",
            )
        )
    connection.execute("SELECT set_config('app.user_id', %s, true)", (principal.subject,))
    row = connection.execute(
        "SELECT status FROM security_recovery_requests WHERE id = %s AND subject = %s",
        (request_id, principal.subject),
    ).fetchone()
    if row is None:
        raise ProblemHTTPError(
            problem_response(
                request,
                status=404,
                code="recovery_not_found",
                title="Solicitação não encontrada",
                detail="A solicitação não foi encontrada.",
            )
        )
    return RecoveryStatus(id=request_id, status=row[0])


@router.get("/solicitacoes-recuperacao", response_model=RecoveryStatus | None)
def latest_recovery(
    request: Request,
    principal: Authenticated,
    connection: Connection,
    settings: Config,
) -> RecoveryStatus | None:
    _require_enabled(request, settings)
    if principal.supabase_aal not in {"aal1", "aal2"}:
        raise ProblemHTTPError(
            problem_response(
                request,
                status=403,
                code="recovery_session_required",
                title="Sessão inadequada",
                detail="Uma sessão autenticada é necessária.",
            )
        )
    connection.execute("SELECT set_config('app.user_id', %s, true)", (principal.subject,))
    row = connection.execute(
        "SELECT id, status FROM security_recovery_requests WHERE subject = %s "
        "ORDER BY created_at DESC, id DESC LIMIT 1",
        (principal.subject,),
    ).fetchone()
    return RecoveryStatus(id=row[0], status=row[1]) if row else None
