from __future__ import annotations

import hashlib
import math
import re
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Literal, NoReturn
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Request, Response, status
from pydantic import BaseModel, ConfigDict, Field

from .config import get_settings
from .reconciliation import run_reconciliation
from .storage import build_object_storage
from .tenant_context import CasesWriteContext, PortalManageContext, TenantContext

ALLOWED_SUFFIXES = {".pdf", ".pdfa", ".tif", ".tiff", ".jpg", ".jpeg", ".png", ".zip"}
IDEMPOTENCY_PATTERN = re.compile(r"^[A-Za-z0-9._:-]{16,255}$")
UPLOAD_PROTOCOL = "dz23.multipart.v1"


class UploadCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    file_name: str = Field(min_length=1, max_length=255)
    size_bytes: int = Field(ge=0)
    total_parts: int = Field(ge=1, le=100_000)


class UploadSessionResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    document_id: UUID
    case_id: UUID
    state: str
    file_name: str
    size_bytes: int
    total_parts: int
    expires_at: datetime
    expiration: datetime
    storage_backend: Literal["local", "s3"]
    part_size_bytes: int
    protocolo: Literal["dz23.multipart.v1"]
    protocol: Literal["dz23.multipart.v1"]
    part_url_template: str


class UploadPartResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    upload_id: UUID
    part_number: int
    size_bytes: int
    sha256: str
    already_present: bool


class UploadPartStateResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    part_number: int
    size_bytes: int
    sha256: str
    etag: str | None = None


class UploadResumeResponse(UploadSessionResponse):
    parts: list[UploadPartStateResponse]


class UploadCompleteResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    upload_id: UUID
    document_id: UUID
    state: str
    server_sha256: str | None
    size_bytes: int


class UploadPresignResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    upload_id: UUID
    part_number: int
    method: str
    url: str
    headers: dict[str, str]
    expires_at: datetime


class UploadPartRegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    size_bytes: int = Field(ge=0)
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    etag: str = Field(min_length=1, max_length=255)


class UploadReconcileResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expired_sessions: int
    cleanup_completed: int
    cleanup_failed: int
    zip_reservations_released: int


router = APIRouter(prefix="/api/v1", tags=["upload"])


@dataclass(frozen=True, slots=True)
class UploadSessionRow:
    id: UUID
    document_id: UUID
    case_id: UUID
    file_name: str
    size_bytes: int
    total_parts: int
    state: str
    expires_at: datetime
    storage_backend: str
    provider_upload_id: str | None
    storage_key: str
    part_size_bytes: int
    quota_released_at: datetime | None


def _reject(request: Request, status_code: int, detail: str) -> NoReturn:
    raise HTTPException(status_code=status_code, detail=detail)


def _idempotency(request: Request) -> str:
    value = request.headers.get("Idempotency-Key", "")
    if not IDEMPOTENCY_PATTERN.fullmatch(value):
        _reject(request, 400, "Idempotency-Key ausente ou inválida.")
    return value


def _safe_name(file_name: str) -> str:
    name = Path(file_name).name.strip()
    if name != file_name.strip() or name in {"", ".", ".."}:
        raise ValueError("nome de arquivo inválido")
    suffix = Path(name).suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise ValueError("formato de arquivo não permitido")
    return name


def _session_from_tuple(row) -> UploadSessionRow:
    return UploadSessionRow(
        id=row[0],
        document_id=row[1],
        case_id=row[2],
        file_name=row[3],
        size_bytes=row[4],
        total_parts=row[5],
        state=row[6],
        expires_at=row[7],
        storage_backend=row[8],
        provider_upload_id=row[9],
        storage_key=row[10],
        part_size_bytes=row[11],
        quota_released_at=row[12],
    )


def _session_row(
    context: TenantContext, upload_id: UUID, *, for_update: bool = False
) -> UploadSessionRow | None:
    row = context.connection.execute(
        """
        SELECT id, document_id, case_id, original_name, declared_size_bytes, total_parts,
               state, expires_at, storage_backend, provider_upload_id, storage_key,
               part_size_bytes, quota_released_at
        FROM f202_upload_sessions
        WHERE id = %s AND tenant_id = current_setting('app.tenant_id', true)::uuid
        """
        + (" FOR UPDATE" if for_update else ""),
        (upload_id,),
    ).fetchone()
    return None if row is None else _session_from_tuple(row)


def _session_by_idempotency(
    context: TenantContext, idempotency_key: str
) -> UploadSessionRow | None:
    row = context.connection.execute(
        """
        SELECT id, document_id, case_id, original_name, declared_size_bytes, total_parts,
               state, expires_at, storage_backend, provider_upload_id, storage_key,
               part_size_bytes, quota_released_at
        FROM f202_upload_sessions
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
          AND idempotency_key = %s
        FOR UPDATE
        """,
        (idempotency_key,),
    ).fetchone()
    return None if row is None else _session_from_tuple(row)


def _response(row: UploadSessionRow, request: Request) -> UploadSessionResponse:
    return UploadSessionResponse(
        id=row.id,
        document_id=row.document_id,
        case_id=row.case_id,
        file_name=row.file_name,
        size_bytes=row.size_bytes,
        total_parts=row.total_parts,
        state=row.state,
        expires_at=row.expires_at,
        storage_backend=row.storage_backend,
        part_size_bytes=row.part_size_bytes,
        expiration=row.expires_at,
        protocolo=UPLOAD_PROTOCOL,
        protocol=UPLOAD_PROTOCOL,
        part_url_template=str(
            request.url_for(
                "upload_part" if row.storage_backend == "local" else "presign_upload_part",
                upload_id=row.id,
                part_number=0,
            )
        ).replace("/0", "/{part_number}"),
    )


def _resume_response(
    context: TenantContext, row: UploadSessionRow, request: Request
) -> UploadResumeResponse:
    parts = context.connection.execute(
        """
        SELECT part_number, size_bytes, sha256, provider_etag
        FROM f202_upload_parts
        WHERE session_id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
        ORDER BY part_number
        """,
        (row.id,),
    ).fetchall()
    session = _response(row, request)
    return UploadResumeResponse(
        **session.model_dump(),
        parts=[
            UploadPartStateResponse(
                part_number=part[0],
                size_bytes=part[1],
                sha256=part[2],
                etag=part[3],
            )
            for part in parts
        ],
    )


def _ensure_active(
    row: UploadSessionRow, request: Request, *, allow_completed: bool = False
) -> None:
    if row.state == "cancelled":
        _reject(request, 409, "Sessão de upload cancelada.")
    if row.state == "expired" or row.expires_at <= datetime.now(UTC):
        _reject(request, 410, "Sessão de upload expirada.")
    if not allow_completed and row.state == "completed":
        _reject(request, 409, "Sessão de upload já finalizada.")


@router.post("/casos/{case_id}/uploads", response_model=UploadSessionResponse, status_code=201)
def create_upload(
    case_id: UUID,
    payload: UploadCreateRequest,
    request: Request,
    context: CasesWriteContext,
) -> UploadSessionResponse | Response:
    idempotency_key = _idempotency(request)
    try:
        file_name = _safe_name(payload.file_name)
    except ValueError as exc:
        _reject(request, 422, str(exc))
    settings = get_settings()
    if payload.size_bytes > settings.upload_max_file_bytes:
        _reject(request, 413, "Arquivo excede o limite configurado.")
    expected_parts = max(1, math.ceil(payload.size_bytes / settings.upload_max_part_bytes))
    if payload.total_parts != expected_parts:
        _reject(request, 422, "total_parts não corresponde ao tamanho e ao limite de parte.")
    case_exists = context.connection.execute(
        """
        SELECT 1 FROM f102_cases
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND deleted_at IS NULL
        """,
        (case_id,),
    ).fetchone()
    if case_exists is None:
        _reject(request, 404, "Caso não encontrado.")
    # Serializa apenas a mesma chave dentro do tenant. A constraint continua sendo
    # a última barreira, mas o lock evita reservar quota e iniciar multipart duas vezes.
    context.connection.execute(
        "SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))",
        (f"{context.tenant_id}:{idempotency_key}",),
    )
    existing = _session_by_idempotency(context, idempotency_key)
    if existing is not None:
        if (
            existing.case_id != case_id
            or existing.file_name != file_name
            or existing.size_bytes != payload.size_bytes
            or existing.total_parts != payload.total_parts
        ):
            _reject(request, 409, "Idempotency-Key já está associada a outro payload.")
        return Response(
            content=_response(existing, request).model_dump_json(),
            status_code=status.HTTP_200_OK,
            media_type="application/json",
        )
    context.connection.execute(
        """
        INSERT INTO f204_upload_quotas
            (tenant_id, max_bytes, max_files)
        VALUES (current_setting('app.tenant_id', true)::uuid, %s, %s)
        ON CONFLICT (tenant_id) DO NOTHING
        """,
        (settings.upload_tenant_max_bytes, settings.upload_tenant_max_files),
    )
    quota = context.connection.execute(
        """
        SELECT max_bytes, max_files, reserved_bytes, reserved_files
        FROM f204_upload_quotas
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
        FOR UPDATE
        """
    ).fetchone()
    assert quota is not None
    if quota[2] + payload.size_bytes > quota[0] or quota[3] + 1 > quota[1]:
        _reject(request, 429, "A quota de ingestão do tenant foi atingida.")
    context.connection.execute(
        """
        UPDATE f204_upload_quotas
        SET reserved_bytes = reserved_bytes + %s,
            reserved_files = reserved_files + 1,
            updated_at = now()
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
        """,
        (payload.size_bytes,),
    )
    upload_id = uuid4()
    document_id = uuid4()
    expires_at = datetime.now(UTC) + timedelta(seconds=settings.upload_session_ttl_seconds)
    storage_key = f"{context.tenant_id}/{upload_id}/{file_name}"
    storage = build_object_storage(settings)
    provider_upload_id = storage.start_multipart(
        key=storage_key, content_type="application/octet-stream"
    )
    context.connection.execute(
        """
        INSERT INTO f201_documents
            (id, tenant_id, case_id, original_name, status, size_bytes, storage_key)
        VALUES (%s, current_setting('app.tenant_id', true)::uuid, %s, %s, 'aceito', %s, %s)
        """,
        (document_id, case_id, file_name, payload.size_bytes, storage_key),
    )
    row = context.connection.execute(
        """
        INSERT INTO f202_upload_sessions
            (id, tenant_id, case_id, document_id, original_name, declared_size_bytes,
            total_parts, idempotency_key, storage_key, storage_backend,
            provider_upload_id, part_size_bytes, state, expires_at)
        VALUES (%s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s,
                %s, %s, %s, %s, %s, %s, 'initiated', %s)
        RETURNING id, document_id, case_id, original_name, declared_size_bytes, total_parts,
                  state, expires_at, storage_backend, provider_upload_id, storage_key,
                  part_size_bytes, quota_released_at
        """,
        (
            upload_id,
            case_id,
            document_id,
            file_name,
            payload.size_bytes,
            payload.total_parts,
            idempotency_key,
            storage_key,
            storage.backend,
            provider_upload_id,
            settings.upload_max_part_bytes,
            expires_at,
        ),
    ).fetchone()
    assert row is not None
    return _response(_session_from_tuple(row), request)


@router.get(
    "/uploads/{upload_id}",
    response_model=UploadResumeResponse,
)
def resume_upload(
    upload_id: UUID, request: Request, context: CasesWriteContext
) -> UploadResumeResponse:
    row = _session_row(context, upload_id)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    _ensure_active(row, request, allow_completed=True)
    return _resume_response(context, row, request)


@router.delete(
    "/uploads/{upload_id}",
    response_model=UploadSessionResponse,
)
def cancel_upload(
    upload_id: UUID, request: Request, context: CasesWriteContext
) -> UploadSessionResponse:
    row = _session_row(context, upload_id, for_update=True)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    if row.state == "cancelled":
        return _response(row, request)
    if row.state == "completed":
        _reject(request, 409, "Sessão de upload já finalizada.")
    if row.state == "expired" or row.expires_at <= datetime.now(UTC):
        _reject(request, 410, "Sessão de upload expirada.")
    context.connection.execute(
        """
        UPDATE f202_upload_sessions
        SET state = 'cancelled', quota_released_at = COALESCE(quota_released_at, now())
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND state IN ('initiated', 'uploading')
        """,
        (upload_id,),
    )
    if row.quota_released_at is None:
        context.connection.execute(
            """
            UPDATE f204_upload_quotas
            SET reserved_bytes = GREATEST(0, reserved_bytes - %s),
                reserved_files = GREATEST(0, reserved_files - 1), updated_at = now()
            WHERE tenant_id = current_setting('app.tenant_id', true)::uuid
            """,
            (row.size_bytes,),
        )
    context.connection.execute(
        """
        INSERT INTO f204_upload_cleanup_tasks
            (tenant_id, session_id, storage_backend, storage_key, provider_upload_id)
        VALUES (current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s)
        ON CONFLICT (tenant_id, session_id) DO NOTHING
        """,
        (upload_id, row.storage_backend, row.storage_key, row.provider_upload_id),
    )
    cancelled = _session_row(context, upload_id)
    assert cancelled is not None
    return _response(cancelled, request)


@router.put(
    "/uploads/{upload_id}/parts/{part_number}",
    response_model=UploadPartResponse,
    name="upload_part",
)
async def upload_part(
    upload_id: UUID,
    part_number: int,
    request: Request,
    context: CasesWriteContext,
) -> UploadPartResponse:
    row = _session_row(context, upload_id)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    _ensure_active(row, request)
    if row.storage_backend != "local":
        _reject(request, 409, "A sessão usa storage presigned; registre a parte pelo provider.")
    if part_number < 1 or part_number > row.total_parts:
        _reject(request, 422, "Número de parte fora do intervalo.")
    settings = get_settings()
    declared_length = request.headers.get("content-length")
    if declared_length is not None and int(declared_length) > row.part_size_bytes:
        _reject(request, 413, "Parte excede o limite configurado.")
    body = await request.body()
    if len(body) > row.part_size_bytes:
        _reject(request, 413, "Parte excede o limite configurado.")
    digest = hashlib.sha256(body).hexdigest()
    root = settings.upload_root / str(context.tenant_id) / str(upload_id) / "parts"
    root.mkdir(parents=True, exist_ok=True)
    path = root / f"{part_number:08d}.part"
    context.connection.execute(
        "SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))",
        (f"{context.tenant_id}:{upload_id}:{part_number}",),
    )
    existing = context.connection.execute(
        """
        SELECT size_bytes, sha256 FROM f202_upload_parts
        WHERE session_id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND part_number = %s
        """,
        (upload_id, part_number),
    ).fetchone()
    if existing is not None:
        if existing != (len(body), digest):
            _reject(request, 409, "A parte já enviada possui conteúdo diferente.")
        return UploadPartResponse(
            upload_id=upload_id,
            part_number=part_number,
            size_bytes=len(body),
            sha256=digest,
            already_present=True,
        )
    path.write_bytes(body)
    context.connection.execute(
        """
        INSERT INTO f202_upload_parts (session_id, tenant_id, part_number, size_bytes, sha256)
        VALUES (%s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s)
        """,
        (upload_id, part_number, len(body), digest),
    )
    context.connection.execute(
        """
        UPDATE f202_upload_sessions
        SET state = 'uploading'
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND state = 'initiated'
        """,
        (upload_id,),
    )
    return UploadPartResponse(
        upload_id=upload_id,
        part_number=part_number,
        size_bytes=len(body),
        sha256=digest,
        already_present=False,
    )


@router.post(
    "/uploads/{upload_id}/parts/{part_number}/presign",
    response_model=UploadPresignResponse,
    name="presign_upload_part",
)
def presign_upload_part(
    upload_id: UUID,
    part_number: int,
    request: Request,
    context: CasesWriteContext,
) -> UploadPresignResponse:
    row = _session_row(context, upload_id)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    _ensure_active(row, request)
    if row.storage_backend != "s3" or not row.provider_upload_id:
        _reject(request, 409, "A sessão não usa storage S3/MinIO presigned.")
    if part_number < 1 or part_number > row.total_parts:
        _reject(request, 422, "Número de parte fora do intervalo.")
    settings = get_settings()
    url = build_object_storage(settings).presign_part(
        key=row.storage_key,
        upload_id=row.provider_upload_id,
        part_number=part_number,
    )
    return UploadPresignResponse(
        upload_id=upload_id,
        part_number=part_number,
        method="PUT",
        url=url,
        headers={},
        expires_at=datetime.now(UTC) + timedelta(seconds=settings.upload_s3_presign_ttl_seconds),
    )


@router.post(
    "/uploads/{upload_id}/parts/{part_number}/register",
    response_model=UploadPartResponse,
)
def register_upload_part(
    upload_id: UUID,
    part_number: int,
    payload: UploadPartRegisterRequest,
    request: Request,
    context: CasesWriteContext,
) -> UploadPartResponse:
    row = _session_row(context, upload_id)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    _ensure_active(row, request)
    if row.storage_backend != "s3":
        _reject(request, 409, "A sessão não usa storage S3/MinIO presigned.")
    if part_number < 1 or part_number > row.total_parts:
        _reject(request, 422, "Número de parte fora do intervalo.")
    if payload.size_bytes > row.part_size_bytes:
        _reject(request, 413, "Parte excede o limite configurado.")
    existing = context.connection.execute(
        """
        SELECT size_bytes, sha256, provider_etag FROM f202_upload_parts
        WHERE session_id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND part_number = %s
        """,
        (upload_id, part_number),
    ).fetchone()
    if existing is not None:
        if existing != (payload.size_bytes, payload.sha256, payload.etag):
            _reject(request, 409, "A parte já registrada possui metadados diferentes.")
        return UploadPartResponse(
            upload_id=upload_id,
            part_number=part_number,
            size_bytes=payload.size_bytes,
            sha256=payload.sha256,
            already_present=True,
        )
    context.connection.execute(
        """
        INSERT INTO f202_upload_parts
            (session_id, tenant_id, part_number, size_bytes, sha256, provider_etag)
        VALUES (%s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s)
        """,
        (upload_id, part_number, payload.size_bytes, payload.sha256, payload.etag),
    )
    context.connection.execute(
        """
        UPDATE f202_upload_sessions
        SET state = 'uploading'
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND state = 'initiated'
        """,
        (upload_id,),
    )
    return UploadPartResponse(
        upload_id=upload_id,
        part_number=part_number,
        size_bytes=payload.size_bytes,
        sha256=payload.sha256,
        already_present=False,
    )


@router.post("/uploads/{upload_id}/complete", response_model=UploadCompleteResponse)
def complete_upload(
    upload_id: UUID, request: Request, context: CasesWriteContext
) -> UploadCompleteResponse:
    row = _session_row(context, upload_id, for_update=True)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    if row.state == "cancelled":
        _reject(request, 409, "Sessão de upload cancelada.")
    if row.state == "expired" or row.expires_at <= datetime.now(UTC):
        _reject(request, 410, "Sessão de upload expirada.")
    if row.state == "completed":
        document = context.connection.execute(
            """SELECT server_sha256, size_bytes FROM f201_documents
               WHERE id = %s
                 AND tenant_id = current_setting('app.tenant_id', true)::uuid""",
            (row.document_id,),
        ).fetchone()
        assert document is not None
        return UploadCompleteResponse(
            upload_id=upload_id,
            document_id=row.document_id,
            state="completed",
            server_sha256=document[0],
            size_bytes=document[1],
        )
    _ensure_active(row, request, allow_completed=True)
    parts = context.connection.execute(
        """
        SELECT part_number, size_bytes, provider_etag FROM f202_upload_parts
        WHERE session_id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
        ORDER BY part_number
        """,
        (upload_id,),
    ).fetchall()
    expected_parts = list(range(1, row.total_parts + 1))
    if len(parts) != row.total_parts or [part[0] for part in parts] != expected_parts:
        _reject(request, 409, "Todas as partes devem ser enviadas antes da finalização.")
    if sum(part[1] for part in parts) != row.size_bytes:
        _reject(request, 422, "O tamanho recebido não corresponde ao declarado.")
    settings = get_settings()
    if row.storage_backend == "s3":
        if not all(part[2] for part in parts) or not row.provider_upload_id:
            _reject(request, 409, "Todas as partes S3 devem ter ETag registrada.")
        build_object_storage(settings).complete_multipart(
            key=row.storage_key,
            upload_id=row.provider_upload_id,
            parts=[{"PartNumber": part[0], "ETag": part[2]} for part in parts],
        )
        context.connection.execute(
            """
            UPDATE f201_documents
            SET completed_at = now()
            WHERE id = %s
              AND tenant_id = current_setting('app.tenant_id', true)::uuid
            """,
            (row.document_id,),
        )
        context.connection.execute(
            """
            UPDATE f202_upload_sessions
            SET state = 'completed', completed_at = now()
            WHERE id = %s
              AND tenant_id = current_setting('app.tenant_id', true)::uuid
            """,
            (upload_id,),
        )
        return UploadCompleteResponse(
            upload_id=upload_id,
            document_id=row.document_id,
            state="completed",
            server_sha256=None,
            size_bytes=row.size_bytes,
        )
    parts_root = settings.upload_root / str(context.tenant_id) / str(upload_id) / "parts"
    final_path = settings.upload_root / str(context.tenant_id) / str(upload_id) / "object"
    final_path.parent.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256()
    with final_path.open("wb") as output:
        for part_number, _, _ in parts:
            with (parts_root / f"{part_number:08d}.part").open("rb") as source:
                while chunk := source.read(1024 * 1024):
                    digest.update(chunk)
                    output.write(chunk)
    server_sha256 = digest.hexdigest()
    context.connection.execute(
        """
        UPDATE f201_documents
        SET server_sha256 = %s, completed_at = now()
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
        """,
        (server_sha256, row.document_id),
    )
    context.connection.execute(
        """
        UPDATE f202_upload_sessions
        SET state = 'completed', completed_at = now()
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
        """,
        (upload_id,),
    )
    return UploadCompleteResponse(
        upload_id=upload_id,
        document_id=row.document_id,
        state="completed",
        server_sha256=server_sha256,
        size_bytes=row.size_bytes,
    )


@router.post("/uploads/reconcile-expired", response_model=UploadReconcileResponse)
def reconcile_expired_uploads_endpoint(
    context: PortalManageContext,
) -> UploadReconcileResponse:
    result = run_reconciliation(context.connection, context.tenant_id, get_settings())
    return UploadReconcileResponse(
        expired_sessions=result.expired_sessions,
        cleanup_completed=result.cleanup_completed,
        cleanup_failed=result.cleanup_failed,
        zip_reservations_released=result.zip_reservations_released,
    )
