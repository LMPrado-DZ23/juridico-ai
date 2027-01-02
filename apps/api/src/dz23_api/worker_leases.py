from typing import Literal
from uuid import UUID

import psycopg
from psycopg import sql

JobTable = Literal["f205_zip_jobs", "f207_page_inventory_jobs", "f208_page_processing_jobs"]
MAX_LEASE_ATTEMPTS = 3
_TABLES = {"f205_zip_jobs", "f207_page_inventory_jobs", "f208_page_processing_jobs"}


def expire_exhausted_leases(
    connection: psycopg.Connection, tenant_id: UUID, table: JobTable
) -> None:
    """Encerra posses vencidas sem tentativas restantes, dentro da transação do claim."""
    if table not in _TABLES:
        raise ValueError("fila inválida")
    connection.execute(
        sql.SQL("""
            WITH exhausted AS (
                SELECT id FROM {table}
                WHERE tenant_id = %s AND attempts >= %s
                  AND (state = 'pending' OR (state = 'leased' AND lease_until <= now()))
                ORDER BY created_at, id
                FOR UPDATE SKIP LOCKED LIMIT 100
            )
            UPDATE {table} AS job
            SET state = 'failed', lease_until = NULL, worker_id = NULL,
                last_error = 'Limite de tentativas após expiração da posse'
            FROM exhausted
            WHERE job.id = exhausted.id AND job.tenant_id = %s
        """).format(table=sql.Identifier(table)),
        (tenant_id, MAX_LEASE_ATTEMPTS, tenant_id),
    )
