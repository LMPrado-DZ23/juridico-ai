"""Posse avaliada pelo relógio do PostgreSQL após obter o lock do job.

A publicação exige token vigente e lease_until > clock_timestamp() na
transição final. O lock permanece até commit/rollback. O commit pode ocorrer
depois do prazo se a transição foi autorizada antes dele. A expiração não
cancela o processamento em andamento e não renova automaticamente a posse.
"""

from typing import Literal
from uuid import UUID

import psycopg
from psycopg import sql

JobTable = Literal["f207_page_inventory_jobs", "f208_page_processing_jobs"]
MAX_LEASE_ATTEMPTS = 3
_TABLES = {"f207_page_inventory_jobs", "f208_page_processing_jobs"}


def lock_job(
    connection: psycopg.Connection,
    tenant_id: UUID,
    table: str,
    job_id: UUID,
    token: int,
) -> bool:
    """Obtém o lock antes de avaliar a validade temporal da posse."""
    if table not in _TABLES | {"f205_zip_jobs"}:
        raise ValueError("fila inválida")
    row = connection.execute(
        sql.SQL(
            "SELECT id FROM {} WHERE id = %s AND tenant_id = %s "
            "AND state = 'leased' AND fencing_token = %s FOR UPDATE"
        ).format(sql.Identifier(table)),
        (job_id, tenant_id, token),
    ).fetchone()
    return row is not None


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
                  AND (state = 'pending' OR (state = 'leased' AND lease_until <= clock_timestamp()))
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
