from __future__ import annotations

import shutil
from dataclasses import dataclass
from pathlib import Path
from uuid import UUID

import psycopg

from .config import Settings
from .storage import S3ObjectStorage


@dataclass(frozen=True, slots=True)
class ReconciliationResult:
    expired_sessions: int
    cleanup_completed: int
    cleanup_failed: int
    zip_reservations_released: int


def reconcile_expired_uploads(connection: psycopg.Connection, tenant_id: UUID) -> int:
    rows = connection.execute(
        """
        SELECT id, declared_size_bytes, storage_backend, storage_key, provider_upload_id
        FROM f202_upload_sessions
        WHERE tenant_id = %s
          AND state IN ('initiated', 'uploading')
          AND expires_at <= now()
          AND quota_released_at IS NULL
        FOR UPDATE SKIP LOCKED
        """,
        (tenant_id,),
    ).fetchall()
    for session_id, size_bytes, backend, storage_key, provider_upload_id in rows:
        connection.execute(
            """
            UPDATE f202_upload_sessions
            SET state = 'expired', quota_released_at = now()
            WHERE id = %s AND tenant_id = %s
            """,
            (session_id, tenant_id),
        )
        connection.execute(
            """
            UPDATE f204_upload_quotas
            SET reserved_bytes = GREATEST(0, reserved_bytes - %s),
                reserved_files = GREATEST(0, reserved_files - 1), updated_at = now()
            WHERE tenant_id = %s
            """,
            (size_bytes, tenant_id),
        )
        connection.execute(
            """
            INSERT INTO f204_upload_cleanup_tasks
                (tenant_id, session_id, storage_backend, storage_key, provider_upload_id)
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT (tenant_id, session_id) DO NOTHING
            """,
            (tenant_id, session_id, backend, storage_key, provider_upload_id),
        )
    return len(rows)


def process_cleanup_tasks(
    connection: psycopg.Connection, tenant_id: UUID, settings: Settings
) -> tuple[int, int]:
    tasks = connection.execute(
        """
        SELECT id, storage_backend, storage_key, provider_upload_id
        FROM f204_upload_cleanup_tasks
        WHERE tenant_id = %s AND state IN ('pending', 'failed')
        ORDER BY created_at
        FOR UPDATE SKIP LOCKED
        LIMIT 100
        """,
        (tenant_id,),
    ).fetchall()
    completed = 0
    failed = 0
    for task_id, backend, storage_key, provider_upload_id in tasks:
        connection.execute(
            """
            UPDATE f204_upload_cleanup_tasks
            SET state = 'processing', attempts = attempts + 1, last_error = NULL
            WHERE id = %s
            """,
            (task_id,),
        )
        try:
            if backend == "s3":
                if not provider_upload_id:
                    raise ValueError("multipart S3 sem provider_upload_id")
                S3ObjectStorage(settings).abort_multipart(
                    key=storage_key, upload_id=provider_upload_id
                )
            else:
                local_root = settings.upload_root / str(tenant_id)
                upload_root = local_root / Path(storage_key).parts[1]
                shutil.rmtree(upload_root, ignore_errors=True)
            connection.execute(
                """
                UPDATE f204_upload_cleanup_tasks
                SET state = 'completed', completed_at = now()
                WHERE id = %s
                """,
                (task_id,),
            )
            completed += 1
        except Exception as exc:
            connection.execute(
                """
                UPDATE f204_upload_cleanup_tasks
                SET state = 'failed', last_error = %s
                WHERE id = %s
                """,
                (str(exc)[:1000], task_id),
            )
            failed += 1
    return completed, failed


def reconcile_expired_zip_reservations(
    connection: psycopg.Connection, tenant_id: UUID
) -> int:
    """Libera quota retida por um worker cujo lease expirou.

    O job permanece ``leased`` até ser reivindicado novamente por
    :func:`claim_zip_job`; alterar o estado aqui para ``failed`` quebraria a
    retomada prevista do runtime. O fencing token continua impedindo que o
    worker antigo publique ou faça novas reservas.
    """

    jobs = connection.execute(
        """
        SELECT id, reserved_bytes, reserved_files
        FROM f205_zip_jobs
        WHERE tenant_id = %s
          AND state = 'leased'
          AND lease_until <= now()
          AND (reserved_bytes > 0 OR reserved_files > 0)
        FOR UPDATE SKIP LOCKED
        """,
        (tenant_id,),
    ).fetchall()
    released = 0
    for job_id, reserved_bytes, reserved_files in jobs:
        updated = connection.execute(
            """
            UPDATE f205_zip_jobs
            SET reserved_bytes = 0, reserved_files = 0
            WHERE id = %s AND tenant_id = %s AND state = 'leased'
              AND lease_until <= now()
            RETURNING id
            """,
            (job_id, tenant_id),
        ).fetchone()
        if updated is None:
            continue
        quota = connection.execute(
            """
            UPDATE f204_upload_quotas
            SET reserved_extraction_bytes = GREATEST(
                    0, reserved_extraction_bytes - %s
                ),
                reserved_extraction_files = GREATEST(
                    0, reserved_extraction_files - %s
                ),
                updated_at = now()
            WHERE tenant_id = %s
            RETURNING tenant_id
            """,
            (reserved_bytes, reserved_files, tenant_id),
        ).fetchone()
        if quota is None:
            raise RuntimeError("quota do tenant não encontrada ao reconciliar job ZIP")
        released += 1
    return released


def run_reconciliation(
    connection: psycopg.Connection, tenant_id: UUID, settings: Settings
) -> ReconciliationResult:
    expired = reconcile_expired_uploads(connection, tenant_id)
    completed, failed = process_cleanup_tasks(connection, tenant_id, settings)
    zip_reservations_released = reconcile_expired_zip_reservations(connection, tenant_id)
    return ReconciliationResult(expired, completed, failed, zip_reservations_released)
