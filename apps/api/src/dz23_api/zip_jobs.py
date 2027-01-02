from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

import psycopg

from .worker_leases import MAX_LEASE_ATTEMPTS, expire_exhausted_leases


@dataclass(frozen=True, slots=True)
class ZipJobClaim:
    job_id: UUID
    fencing_token: int
    source_storage_key: str
    lease_until: datetime


def enqueue_zip_job(
    connection: psycopg.Connection,
    tenant_id: UUID,
    session_id: UUID,
    source_storage_key: str,
) -> UUID:
    job_id = uuid4()
    row = connection.execute(
        """
        INSERT INTO f205_zip_jobs (id, tenant_id, session_id, source_storage_key)
        VALUES (%s, %s, %s, %s)
        ON CONFLICT (tenant_id, session_id)
        DO UPDATE SET source_storage_key = EXCLUDED.source_storage_key
        RETURNING id
        """,
        (job_id, tenant_id, session_id, source_storage_key),
    ).fetchone()
    assert row is not None
    return row[0]


def claim_zip_job(
    connection: psycopg.Connection,
    tenant_id: UUID,
    worker_id: str,
    lease_seconds: int = 300,
) -> ZipJobClaim | None:
    if lease_seconds <= 0:
        raise ValueError("lease_seconds deve ser positivo")
    expire_exhausted_leases(connection, tenant_id, "f205_zip_jobs")
    lease_until = datetime.now(UTC) + timedelta(seconds=lease_seconds)
    row = connection.execute(
        """
        SELECT id, source_storage_key, fencing_token
        FROM f205_zip_jobs
        WHERE tenant_id = %s
          AND attempts < %s
          AND (state = 'pending' OR (state = 'leased' AND lease_until <= now()))
        ORDER BY created_at, id
        FOR UPDATE SKIP LOCKED
        LIMIT 1
        """,
        (tenant_id, MAX_LEASE_ATTEMPTS),
    ).fetchone()
    if row is None:
        return None
    next_token = row[2] + 1
    updated = connection.execute(
        """
        UPDATE f205_zip_jobs
        SET state = 'leased', worker_id = %s, lease_until = %s,
            fencing_token = %s, attempts = attempts + 1, last_error = NULL
        WHERE id = %s AND tenant_id = %s
        RETURNING id, source_storage_key, fencing_token, lease_until
        """,
        (worker_id, lease_until, next_token, row[0], tenant_id),
    ).fetchone()
    assert updated is not None
    return ZipJobClaim(updated[0], updated[2], updated[1], updated[3])


def reserve_zip_output(
    connection: psycopg.Connection,
    tenant_id: UUID,
    job: ZipJobClaim,
    bytes_to_reserve: int,
    files_to_reserve: int,
) -> bool:
    if bytes_to_reserve < 0 or files_to_reserve < 0:
        raise ValueError("reserva de ZIP não pode ser negativa")
    row = connection.execute(
        """
        UPDATE f204_upload_quotas
        SET reserved_extraction_bytes = reserved_extraction_bytes + %s,
            reserved_extraction_files = reserved_extraction_files + %s,
            updated_at = now()
        WHERE tenant_id = %s
          AND reserved_bytes + reserved_extraction_bytes + %s <= max_bytes
          AND reserved_files + reserved_extraction_files + %s <= max_files
        RETURNING tenant_id
        """,
        (bytes_to_reserve, files_to_reserve, tenant_id, bytes_to_reserve, files_to_reserve),
    ).fetchone()
    if row is None:
        return False
    updated = connection.execute(
        """
        UPDATE f205_zip_jobs
        SET reserved_bytes = reserved_bytes + %s,
            reserved_files = reserved_files + %s
        WHERE id = %s AND tenant_id = %s AND state = 'leased'
          AND fencing_token = %s AND lease_until > now()
        RETURNING id
        """,
        (bytes_to_reserve, files_to_reserve, job.job_id, tenant_id, job.fencing_token),
    ).fetchone()
    if updated is None:
        connection.execute(
            """
            UPDATE f204_upload_quotas
            SET reserved_extraction_bytes = reserved_extraction_bytes - %s,
                reserved_extraction_files = reserved_extraction_files - %s,
                updated_at = now()
            WHERE tenant_id = %s
            """,
            (bytes_to_reserve, files_to_reserve, tenant_id),
        )
        return False
    return True


def complete_zip_job(connection: psycopg.Connection, tenant_id: UUID, job: ZipJobClaim) -> bool:
    row = connection.execute(
        """
        UPDATE f205_zip_jobs
        SET state = 'completed', completed_at = now(), lease_until = NULL
        WHERE id = %s AND tenant_id = %s AND state = 'leased'
          AND fencing_token = %s AND lease_until > now()
        RETURNING reserved_bytes, reserved_files
        """,
        (job.job_id, tenant_id, job.fencing_token),
    ).fetchone()
    if row is None:
        return False
    connection.execute(
        """
        UPDATE f204_upload_quotas
        SET reserved_extraction_bytes = GREATEST(0, reserved_extraction_bytes - %s),
            reserved_extraction_files = GREATEST(0, reserved_extraction_files - %s),
            updated_at = now()
        WHERE tenant_id = %s
        """,
        (row[0], row[1], tenant_id),
    )
    return True


def fail_zip_job(
    connection: psycopg.Connection,
    tenant_id: UUID,
    job: ZipJobClaim,
    error: str,
) -> bool:
    row = connection.execute(
        """
        UPDATE f205_zip_jobs
        SET state = 'failed', lease_until = NULL, last_error = %s
        WHERE id = %s AND tenant_id = %s AND state = 'leased'
          AND fencing_token = %s
        RETURNING reserved_bytes, reserved_files
        """,
        (error[:1000], job.job_id, tenant_id, job.fencing_token),
    ).fetchone()
    if row is None:
        return False
    connection.execute(
        """
        UPDATE f204_upload_quotas
        SET reserved_extraction_bytes = GREATEST(0, reserved_extraction_bytes - %s),
            reserved_extraction_files = GREATEST(0, reserved_extraction_files - %s),
            updated_at = now()
        WHERE tenant_id = %s
        """,
        (row[0], row[1], tenant_id),
    )
    return True
