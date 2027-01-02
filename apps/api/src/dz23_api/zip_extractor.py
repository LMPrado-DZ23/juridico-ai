from __future__ import annotations

import shutil
import uuid
import zipfile
from dataclasses import replace
from pathlib import Path, PurePosixPath

import psycopg

from .config import Settings
from .zip_jobs import ZipJobClaim, complete_zip_job, fail_zip_job, reserve_zip_output
from .zip_safety import ZipEntryInspection, ZipSafetyPolicy, inspect_zip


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


def _extract_entries(
    archive: zipfile.ZipFile,
    entries: tuple[ZipEntryInspection, ...] | list[ZipEntryInspection],
    staging: Path,
    policy: ZipSafetyPolicy,
) -> None:
    """Write the inspected entries while re-enforcing the aggregate byte limit.

    Inspection and extraction are separate reads. Rechecking the total here
    prevents a changed or adversarial object from exceeding the reserved quota
    between those reads.
    """

    total_written = 0
    for entry in entries:
        target = _safe_target(staging, entry.name)
        target.parent.mkdir(parents=True, exist_ok=True)
        written = 0
        created = False
        try:
            with archive.open(entry.name, "r") as source_stream, target.open("xb") as output:
                created = True
                while chunk := source_stream.read(policy.chunk_size):
                    next_written = written + len(chunk)
                    next_total = total_written + len(chunk)
                    if next_written > policy.max_uncompressed_bytes:
                        raise ValueError("entrada ZIP excedeu o limite descompactado")
                    if next_total > policy.max_uncompressed_bytes:
                        raise ValueError("ZIP excedeu o limite descompactado durante a extração")
                    output.write(chunk)
                    written = next_written
                    total_written = next_total
            if written != entry.actual_size:
                raise ValueError("tamanho extraído divergente do manifesto")
        except Exception:
            if created:
                target.unlink(missing_ok=True)
            raise


def extract_zip_job(
    connection: psycopg.Connection,
    tenant_id: uuid.UUID,
    job: ZipJobClaim,
    settings: Settings,
) -> int:
    """Extract one claimed local ZIP and publish its manifest atomically."""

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

    extraction_root = settings.upload_root / str(tenant_id) / source.parts[-2] / "extracted"
    staging = extraction_root.parent / f".staging-{job.job_id}-{job.fencing_token}"
    published = False
    try:
        shutil.rmtree(staging, ignore_errors=True)
        staging.mkdir(parents=True, exist_ok=False)
        with zipfile.ZipFile(source) as archive:
            # A segunda leitura não pode gravar mais do que foi reservado.
            extraction_policy = replace(
                policy,
                max_uncompressed_bytes=min(
                    policy.max_uncompressed_bytes, inspection.uncompressed_bytes
                ),
            )
            _extract_entries(archive, files, staging, extraction_policy)

        if extraction_root.exists():
            shutil.rmtree(extraction_root)
        staging.rename(extraction_root)
        published = True
        for entry in files:
            connection.execute(
                """
                INSERT INTO f206_zip_entries
                    (id, tenant_id, job_id, document_id, entry_name, extracted_path, size_bytes)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (tenant_id, job_id, entry_name) DO NOTHING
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
    except Exception as exc:
        shutil.rmtree(staging, ignore_errors=True)
        if published:
            shutil.rmtree(extraction_root, ignore_errors=True)
        fail_zip_job(connection, tenant_id, job, str(exc))
        raise
