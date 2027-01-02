from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from uuid import UUID, uuid4

import psycopg

from .worker_leases import MAX_LEASE_ATTEMPTS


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
    _expire_zip_leases(connection, tenant_id)
    row = connection.execute(
        """
        SELECT id, source_storage_key, fencing_token
        FROM f205_zip_jobs
        WHERE tenant_id = %s
          AND attempts < %s
          AND (state = 'pending' OR (state = 'leased' AND lease_until <= clock_timestamp()))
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
        SET state = 'leased', worker_id = %s,
            lease_until = clock_timestamp() + %s * interval '1 second',
            fencing_token = %s, attempts = attempts + 1, last_error = NULL
        WHERE id = %s AND tenant_id = %s
        RETURNING id, source_storage_key, fencing_token, lease_until
        """,
        (worker_id, lease_seconds, next_token, row[0], tenant_id),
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
    existing = connection.execute(
        """
        SELECT reserved_bytes, reserved_files FROM f205_zip_jobs
        WHERE id = %s AND tenant_id = %s AND state = 'leased'
          AND fencing_token = %s AND lease_until > clock_timestamp()
        FOR UPDATE
        """,
        (job.job_id, tenant_id, job.fencing_token),
    ).fetchone()
    if existing is None:
        return False
    if existing != (0, 0):
        return existing == (bytes_to_reserve, files_to_reserve)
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
          AND fencing_token = %s AND lease_until > clock_timestamp()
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


def _finish_zip_job(
    connection: psycopg.Connection,
    tenant_id: UUID,
    job_id: UUID,
    token: int,
    *,
    completed: bool,
    error: str | None = None,
    exhausted: bool = False,
) -> bool:
    # A liberação e a transição são uma única instrução. Sem quota consistente,
    # nenhuma linha muda. O token e o lock impedem liberação por posse antiga.
    locked = connection.execute(
        "SELECT id FROM f205_zip_jobs WHERE id = %s AND tenant_id = %s "
        "AND fencing_token = %s FOR UPDATE",
        (job_id, tenant_id, token),
    ).fetchone()
    if locked is None:
        return False
    quota = connection.execute(
        "SELECT tenant_id FROM f204_upload_quotas WHERE tenant_id = %s FOR UPDATE",
        (tenant_id,),
    ).fetchone()
    if quota is None:
        raise ValueError("quota ZIP ausente ou inconsistente")
    # O relógio é consultado depois dos locks, inclusive após espera por quota.
    row = connection.execute(
        """
        WITH target AS (
            SELECT id, reserved_bytes, reserved_files FROM f205_zip_jobs
            WHERE id = %s AND tenant_id = %s AND fencing_token = %s
              AND (
                (%s AND attempts >= %s AND
                  (state = 'pending' OR (state = 'leased' AND lease_until <= clock_timestamp())))
                OR (NOT %s AND state = 'leased' AND (NOT %s OR lease_until > clock_timestamp()))
              )
            FOR UPDATE
        ), released AS (
            UPDATE f204_upload_quotas AS q
            SET reserved_extraction_bytes = q.reserved_extraction_bytes - target.reserved_bytes,
                reserved_extraction_files = q.reserved_extraction_files - target.reserved_files,
                updated_at = now()
            FROM target
            WHERE q.tenant_id = %s
              AND q.reserved_extraction_bytes >= target.reserved_bytes
              AND q.reserved_extraction_files >= target.reserved_files
            RETURNING q.tenant_id
        ), finished AS (
            UPDATE f205_zip_jobs AS j
            SET state = %s, lease_until = NULL, worker_id = NULL,
                reserved_bytes = 0, reserved_files = 0, last_error = %s,
                completed_at = CASE WHEN %s THEN now() ELSE completed_at END
            FROM target
            WHERE j.id = target.id AND j.tenant_id = %s AND EXISTS (SELECT 1 FROM released)
            RETURNING j.id
        )
        SELECT EXISTS (SELECT 1 FROM target), EXISTS (SELECT 1 FROM finished)
        """,
        (
            job_id,
            tenant_id,
            token,
            exhausted,
            MAX_LEASE_ATTEMPTS,
            exhausted,
            completed,
            tenant_id,
            "completed" if completed else "failed",
            error[:1000] if error else None,
            completed,
            tenant_id,
        ),
    ).fetchone()
    if row[0] and not row[1]:
        raise ValueError("quota ZIP ausente ou inconsistente")
    return bool(row[1])


def _expire_zip_leases(connection: psycopg.Connection, tenant_id: UUID) -> None:
    rows = connection.execute(
        """
        SELECT id, fencing_token FROM f205_zip_jobs
        WHERE tenant_id = %s AND attempts >= %s
          AND (state = 'pending' OR (state = 'leased' AND lease_until <= clock_timestamp()))
        ORDER BY created_at, id
        FOR UPDATE SKIP LOCKED LIMIT 100
        """,
        (tenant_id, MAX_LEASE_ATTEMPTS),
    ).fetchall()
    for job_id, token in rows:
        _finish_zip_job(
            connection,
            tenant_id,
            job_id,
            token,
            completed=False,
            exhausted=True,
            error="Limite de tentativas após expiração da posse",
        )


def complete_zip_job(connection: psycopg.Connection, tenant_id: UUID, job: ZipJobClaim) -> bool:
    return _finish_zip_job(connection, tenant_id, job.job_id, job.fencing_token, completed=True)


def fail_zip_job(
    connection: psycopg.Connection,
    tenant_id: UUID,
    job: ZipJobClaim,
    error: str,
) -> bool:
    return _finish_zip_job(
        connection, tenant_id, job.job_id, job.fencing_token, completed=False, error=error
    )
