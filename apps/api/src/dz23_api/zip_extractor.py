from __future__ import annotations

import os
import re
import shutil
import uuid
import zipfile
from pathlib import Path, PurePosixPath

import psycopg

from .config import Settings
from .worker_leases import lock_job
from .zip_jobs import ZipJobClaim, complete_zip_job, reserve_zip_output
from .zip_safety import ZipSafetyPolicy, inspect_zip


class ZipExtractionUnsupported(RuntimeError):
    """The configured object-storage backend has no safe reader yet."""


def _local_source(settings: Settings, tenant_id: uuid.UUID, storage_key: str) -> Path:
    parts = PurePosixPath(storage_key).parts
    if len(parts) < 3 or parts[0] != str(tenant_id):
        raise ValueError("storage_key fora do prefixo do tenant")
    upload_id = parts[1]
    if not upload_id:
        raise ValueError("storage_key sem upload_id")
    source = settings.upload_root / str(tenant_id) / upload_id / "object"
    resolved_root = (settings.upload_root / str(tenant_id)).resolve()
    if resolved_root not in source.resolve().parents:
        raise ValueError("objeto fora da raiz do tenant")
    return source


def _safe_target(root: Path, name: str) -> Path:
    target = root.joinpath(*PurePosixPath(name).parts)
    resolved_root = root.resolve()
    if resolved_root not in target.resolve().parents:
        raise ValueError("entrada ZIP fora do staging")
    return target


def _publish_staging(staging: Path, published: Path) -> None:
    """Publica uma versão imutável no mesmo volume, sem substituir versões anteriores."""
    if published.exists():
        raise FileExistsError(published)
    staging.rename(published)
    if os.name != "nt":
        descriptor = os.open(published.parent, os.O_RDONLY)
        try:
            os.fsync(descriptor)
        finally:
            os.close(descriptor)


def reconcile_zip_artifacts(
    connection: psycopg.Connection, tenant_id: uuid.UUID, settings: Settings
) -> int:
    """Remove versões órfãs após consultar referências confirmadas e bloquear o job."""
    root = settings.upload_root / str(tenant_id)
    if not root.exists():
        return 0
    removed = 0
    pattern = re.compile(r"\.zip-(?:stage|published)-([0-9a-f]{32})-[0-9a-f]{32}")
    for directory in sorted(root.iterdir()):
        if directory.is_symlink() or not directory.is_dir():
            continue
        try:
            uuid.UUID(directory.name)
        except ValueError:
            continue
        for artifact in sorted(directory.iterdir()):
            match = pattern.fullmatch(artifact.name)
            if not match or artifact.is_symlink() or not artifact.is_dir():
                continue
            job_id = uuid.UUID(hex=match.group(1))
            row = connection.execute(
                """
                SELECT s.storage_key FROM f205_zip_jobs AS j
                JOIN f202_upload_sessions AS s
                  ON s.id = j.session_id AND s.tenant_id = j.tenant_id
                WHERE j.id = %s AND j.tenant_id = %s
                FOR UPDATE OF j SKIP LOCKED
                """,
                (job_id, tenant_id),
            ).fetchone()
            if row is None or _local_source(settings, tenant_id, row[0]).parent != directory:
                continue
            references = connection.execute(
                "SELECT extracted_path FROM f206_zip_entries WHERE tenant_id = %s AND job_id = %s",
                (tenant_id, job_id),
            ).fetchall()
            resolved = artifact.resolve()
            if any(
                resolved in (settings.upload_root / ref[0]).resolve().parents for ref in references
            ):
                continue
            shutil.rmtree(artifact)
            removed += 1
    return removed


def extract_zip_job(
    connection: psycopg.Connection,
    tenant_id: uuid.UUID,
    job: ZipJobClaim,
    settings: Settings,
) -> int:
    """Extract one claimed local ZIP and publish its manifest atomically."""

    if not lock_job(connection, tenant_id, "f205_zip_jobs", job.job_id, job.fencing_token):
        raise ValueError("posse do job ZIP inválida")
    locked = connection.execute(
        """
        SELECT id FROM f205_zip_jobs
        WHERE id = %s AND tenant_id = %s AND state = 'leased'
          AND fencing_token = %s AND lease_until > clock_timestamp()
        """,
        (job.job_id, tenant_id, job.fencing_token),
    ).fetchone()
    if locked is None:
        raise ValueError("lease do job ZIP expirou antes da extração")
    session = connection.execute(
        """
        SELECT s.case_id, s.document_id, s.storage_backend, s.storage_key
        FROM f202_upload_sessions AS s
        WHERE s.tenant_id = %s AND s.id = (
            SELECT session_id FROM f205_zip_jobs WHERE id = %s AND tenant_id = %s
        )
        """,
        (tenant_id, job.job_id, tenant_id),
    ).fetchone()
    if session is None:
        raise ValueError("sessão do job ZIP não encontrada")
    if session[2] != "local":
        raise ZipExtractionUnsupported("extração S3/MinIO exige leitor de objeto seguro")

    source = _local_source(settings, tenant_id, session[3])
    policy = ZipSafetyPolicy(
        max_compressed_bytes=settings.upload_zip_max_compressed_bytes,
        max_uncompressed_bytes=settings.upload_zip_max_uncompressed_bytes,
        max_entries=settings.upload_zip_max_entries,
        max_depth=settings.upload_zip_max_depth,
        max_entry_compression_ratio=settings.upload_zip_max_entry_compression_ratio,
    )
    inspection = inspect_zip(str(source), policy)
    files = [entry for entry in inspection.entries if not entry.is_directory]
    if not reserve_zip_output(
        connection, tenant_id, job, inspection.uncompressed_bytes, len(files)
    ):
        raise ValueError("quota de extração ZIP insuficiente")

    attempt_id = uuid.uuid4().hex
    staging = source.parent / f".zip-stage-{job.job_id.hex}-{attempt_id}"
    extraction_root = source.parent / f".zip-published-{job.job_id.hex}-{attempt_id}"
    staging.mkdir(parents=True, exist_ok=False)
    try:
        with zipfile.ZipFile(source) as archive:
            for entry in files:
                target = _safe_target(staging, entry.name)
                target.parent.mkdir(parents=True, exist_ok=True)
                written = 0
                with archive.open(entry.name, "r") as source_stream, target.open("xb") as output:
                    while chunk := source_stream.read(policy.chunk_size):
                        written += len(chunk)
                        if written > policy.max_uncompressed_bytes:
                            raise ValueError("entrada ZIP excedeu o limite durante a extração")
                        output.write(chunk)
                    output.flush()
                    os.fsync(output.fileno())
                if written != entry.actual_size:
                    raise ValueError("tamanho extraído divergente do manifesto")

        _publish_staging(staging, extraction_root)
        for entry in files:
            connection.execute(
                """
                INSERT INTO f206_zip_entries
                    (id, tenant_id, job_id, document_id, entry_name, extracted_path, size_bytes)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    uuid.uuid4(),
                    tenant_id,
                    job.job_id,
                    session[1],
                    entry.name,
                    str(
                        (extraction_root / PurePosixPath(entry.name)).relative_to(
                            settings.upload_root
                        )
                    ),
                    entry.actual_size,
                ),
            )
        connection.execute(
            "UPDATE f201_documents SET status = 'enumerado' WHERE id = %s AND tenant_id = %s",
            (session[1], tenant_id),
        )
        if not complete_zip_job(connection, tenant_id, job):
            raise ValueError("lease do job ZIP expirou antes da publicação")
        return len(files)
    except Exception:
        # Uma versão já publicada pode ter sido confirmada ou revertida pelo banco.
        # A reconciliação posterior consulta o estado confirmado antes de removê-la.
        shutil.rmtree(staging, ignore_errors=True)
        raise
