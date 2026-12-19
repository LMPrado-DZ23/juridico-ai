from __future__ import annotations

import hashlib
import math
import re
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Request, Response, status
from pydantic import BaseModel, ConfigDict, Field

from .config import get_settings
from .reconciliation import run_reconciliation
from .storage import build_object_storage
from .tenant_context import CasesWriteContext, PortalManageContext, TenantContext

ALLOWED_SUFFIXES = {".pdf", ".pdfa", ".tif", ".tiff", ".jpg", ".jpeg", ".png", ".zip"}
IDEMPOTENCY_PATTERN = re.compile(r"^[A-Za-z0-9._:-]{16,255}$")


class UploadCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    file_name: str = Field(min_length=1, max_length=255)
    size_bytes: int = Field(ge=0)
    total_parts: int = Field(ge=1, le=100_000)


class UploadSessionResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID
    document_id: UUID
    state: str
    file_name: str
    size_bytes: int
    total_parts: int
    expires_at: datetime
    part_url_template: str


class UploadPartResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    upload_id: UUID
    part_number: int
    size_bytes: int
    sha256: str
    already_present: bool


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


router = APIRouter(prefix="/api/v1", tags=["upload"])


def _reject(request: Request, status_code: int, detail: str) -> None:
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


def _session_row(context: TenantContext, upload_id: UUID):
    return context.connection.execute(
        """
        SELECT id, document_id, original_name, declared_size_bytes, total_parts,
               state, expires_at, storage_backend, provider_upload_id
        FROM f202_upload_sessions
        WHERE id = %s AND tenant_id = current_setting('app.tenant_id', true)::uuid
        """,
        (upload_id,),
    ).fetchone()


def _response(row, request: Request) -> UploadSessionResponse:
    return UploadSessionResponse(
        id=row[0],
        document_id=row[1],
        file_name=row[2],
        size_bytes=row[3],
        total_parts=row[4],
        state=row[5],
        expires_at=row[6],
        part_url_template=str(
            request.url_for("upload_part", upload_id=row[0], part_number=0)
        ).replace("/0", "/{part_number}"),
    )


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
    existing = context.connection.execute(
        """
        SELECT id, document_id, original_name, declared_size_bytes, total_parts, state, expires_at
        FROM f202_upload_sessions
        WHERE tenant_id = current_setting('app.tenant_id', true)::uuid AND idempotency_key = %s
        """,
        (idempotency_key,),
    ).fetchone()
    if existing is not None:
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
            provider_upload_id, state, expires_at)
        VALUES (%s, current_setting('app.tenant_id', true)::uuid, %s, %s, %s, %s,
                %s, %s, %s, %s, %s, 'initiated', %s)
        RETURNING id, document_id, original_name, declared_size_bytes, total_parts,
                  state, expires_at, storage_backend, provider_upload_id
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
            settings.upload_storage_backend,
            provider_upload_id,
            expires_at,
        ),
    ).fetchone()
    assert row is not None
    return _response(row, request)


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
    if row[5] == "completed":
        _reject(request, 409, "Sessão de upload já finalizada.")
    if row[6] <= datetime.now(UTC):
        _reject(request, 410, "Sessão de upload expirada.")
    if part_number < 1 or part_number > row[4]:
        _reject(request, 422, "Número de parte fora do intervalo.")
    settings = get_settings()
    declared_length = request.headers.get("content-length")
    if declared_length is not None and int(declared_length) > settings.upload_max_part_bytes:
        _reject(request, 413, "Parte excede o limite configurado.")
    body = await request.body()
    if len(body) > settings.upload_max_part_bytes:
        _reject(request, 413, "Parte excede o limite configurado.")
    digest = hashlib.sha256(body).hexdigest()
    root = settings.upload_root / str(context.tenant_id) / str(upload_id) / "parts"
    root.mkdir(parents=True, exist_ok=True)
    path = root / f"{part_number:08d}.part"
    existing = context.connection.execute(
        """
        SELECT size_bytes, sha256 FROM f202_upload_parts
        WHERE session_id = %s AND part_number = %s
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
        "UPDATE f202_upload_sessions SET state = 'uploading' WHERE id = %s AND state = 'initiated'",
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
    if row[7] != "s3" or not row[8]:
        _reject(request, 409, "A sessão não usa storage S3/MinIO presigned.")
    if row[5] == "completed":
        _reject(request, 409, "Sessão de upload já finalizada.")
    if row[6] <= datetime.now(UTC):
        _reject(request, 410, "Sessão de upload expirada.")
    if part_number < 1 or part_number > row[4]:
        _reject(request, 422, "Número de parte fora do intervalo.")
    settings = get_settings()
    url = build_object_storage(settings).presign_part(
        key=f"{context.tenant_id}/{upload_id}/{row[2]}",
        upload_id=row[8],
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
    if row[7] != "s3":
        _reject(request, 409, "A sessão não usa storage S3/MinIO presigned.")
    if row[5] == "completed":
        _reject(request, 409, "Sessão de upload já finalizada.")
    if part_number < 1 or part_number > row[4]:
        _reject(request, 422, "Número de parte fora do intervalo.")
    if payload.size_bytes > get_settings().upload_max_part_bytes:
        _reject(request, 413, "Parte excede o limite configurado.")
    existing = context.connection.execute(
        """
        SELECT size_bytes, sha256, provider_etag FROM f202_upload_parts
        WHERE session_id = %s AND part_number = %s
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
        "UPDATE f202_upload_sessions SET state = 'uploading' WHERE id = %s AND state = 'initiated'",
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
    row = _session_row(context, upload_id)
    if row is None:
        _reject(request, 404, "Sessão de upload não encontrada.")
    if row[5] == "completed":
        document = context.connection.execute(
            "SELECT server_sha256, size_bytes FROM f201_documents WHERE id = %s", (row[1],)
        ).fetchone()
        assert document is not None
        return UploadCompleteResponse(
            upload_id=upload_id,
            document_id=row[1],
            state="completed",
            server_sha256=document[0],
            size_bytes=document[1],
        )
    if row[6] <= datetime.now(UTC):
        _reject(request, 410, "Sessão de upload expirada.")
    parts = context.connection.execute(
        """
        SELECT part_number, size_bytes, provider_etag FROM f202_upload_parts
        WHERE session_id = %s ORDER BY part_number
        """,
        (upload_id,),
    ).fetchall()
    if len(parts) != row[4] or [part[0] for part in parts] != list(range(1, row[4] + 1)):
        _reject(request, 409, "Todas as partes devem ser enviadas antes da finalização.")
    if sum(part[1] for part in parts) != row[3]:
        _reject(request, 422, "O tamanho recebido não corresponde ao declarado.")
    settings = get_settings()
    if row[7] == "s3":
        if not all(part[2] for part in parts) or not row[8]:
            _reject(request, 409, "Todas as partes S3 devem ter ETag registrada.")
        build_object_storage(settings).complete_multipart(
            key=f"{context.tenant_id}/{upload_id}/{row[2]}",
            upload_id=row[8],
            parts=[{"PartNumber": part[0], "ETag": part[2]} for part in parts],
        )
        context.connection.execute(
            "UPDATE f201_documents SET completed_at = now() WHERE id = %s",
            (row[1],),
        )
        context.connection.execute(
            "UPDATE f202_upload_sessions SET state = 'completed', completed_at = now() "
            "WHERE id = %s",
            (upload_id,),
        )
        return UploadCompleteResponse(
            upload_id=upload_id,
            document_id=row[1],
            state="completed",
            server_sha256=None,
            size_bytes=row[3],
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
        "UPDATE f201_documents SET server_sha256 = %s, completed_at = now() WHERE id = %s",
        (server_sha256, row[1]),
    )
    context.connection.execute(
        "UPDATE f202_upload_sessions SET state = 'completed', completed_at = now() WHERE id = %s",
        (upload_id,),
    )
    return UploadCompleteResponse(
        upload_id=upload_id,
        document_id=row[1],
        state="completed",
        server_sha256=server_sha256,
        size_bytes=row[3],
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
    )
