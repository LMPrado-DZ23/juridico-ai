from __future__ import annotations

from dataclasses import dataclass
from typing import Literal
from uuid import UUID

import psycopg

from .config import Settings
from .page_inventory import claim_page_inventory, enumerate_page_inventory, fail_page_inventory_job
from .page_processing import claim_page_processing, fail_page_processing_job, process_page_job
from .zip_extractor import extract_zip_job
from .zip_jobs import claim_zip_job, fail_zip_job

JobKind = Literal["zip", "page_inventory", "page_processing"]
RunStatus = Literal["idle", "completed", "blocked", "failed"]


@dataclass(frozen=True, slots=True)
class WorkerResult:
    kind: JobKind
    status: RunStatus
    job_id: UUID | None = None
    detail: str | None = None


def _validate_lease_seconds(lease_seconds: int) -> None:
    """Reject claims that would start with an already expired lease."""

    if isinstance(lease_seconds, bool) or not isinstance(lease_seconds, int):
        raise ValueError("lease_seconds deve ser um inteiro positivo")
    if lease_seconds < 1:
        raise ValueError("lease_seconds deve ser um inteiro positivo")


def run_worker_once(
    connection: psycopg.Connection,
    tenant_id: UUID,
    worker_id: str,
    settings: Settings,
    kind: JobKind,
    *,
    lease_seconds: int = 300,
) -> WorkerResult:
    """Executa no máximo um job, com lease/fencing já aplicados pelos módulos.

    O chamador deve manter a transação e fazer commit/rollback por execução.
    Jobs vencidos podem ser reivindicados novamente; publicação duplicada é
    recusada pelo token de fencing e pelas chaves únicas do banco.
    """

    _validate_lease_seconds(lease_seconds)

    if kind == "zip":
        job = claim_zip_job(connection, tenant_id, worker_id, lease_seconds)
        if job is None:
            return WorkerResult(kind, "idle")
        connection.execute("SAVEPOINT dz23_worker_job")
        try:
            count = extract_zip_job(connection, tenant_id, job, settings)
            connection.execute("RELEASE SAVEPOINT dz23_worker_job")
            return WorkerResult(kind, "completed", job.job_id, f"{count} entrada(s)")
        except Exception as exc:
            connection.execute("ROLLBACK TO SAVEPOINT dz23_worker_job")
            fail_zip_job(connection, tenant_id, job, str(exc))
            connection.execute("RELEASE SAVEPOINT dz23_worker_job")
            return WorkerResult(kind, "failed", job.job_id, str(exc)[:1000])

    if kind == "page_inventory":
        job = claim_page_inventory(connection, tenant_id, worker_id, lease_seconds)
        if job is None:
            return WorkerResult(kind, "idle")
        connection.execute("SAVEPOINT dz23_worker_job")
        try:
            count = enumerate_page_inventory(connection, tenant_id, job, settings)
            connection.execute("RELEASE SAVEPOINT dz23_worker_job")
            return WorkerResult(kind, "completed", job.job_id, f"{count} página(s)")
        except Exception as exc:
            connection.execute("ROLLBACK TO SAVEPOINT dz23_worker_job")
            fail_page_inventory_job(connection, tenant_id, job, str(exc))
            connection.execute("RELEASE SAVEPOINT dz23_worker_job")
            return WorkerResult(kind, "failed", job.job_id, str(exc)[:1000])

    if kind != "page_processing":
        raise ValueError(f"kind de job inválido: {kind}")
    job = claim_page_processing(connection, tenant_id, worker_id, lease_seconds)
    if job is None:
        return WorkerResult(kind, "idle")
    connection.execute("SAVEPOINT dz23_worker_job")
    try:
        outcome = process_page_job(connection, tenant_id, job, settings)
        status: RunStatus = "blocked" if outcome == "blocked_ocr" else "completed"
        connection.execute("RELEASE SAVEPOINT dz23_worker_job")
        return WorkerResult(kind, status, job.job_id, outcome)
    except Exception as exc:
        connection.execute("ROLLBACK TO SAVEPOINT dz23_worker_job")
        fail_page_processing_job(connection, tenant_id, job, str(exc))
        connection.execute("RELEASE SAVEPOINT dz23_worker_job")
        return WorkerResult(kind, "failed", job.job_id, str(exc)[:1000])


def drain_worker(
    connection: psycopg.Connection,
    tenant_id: UUID,
    worker_id: str,
    settings: Settings,
    kind: JobKind,
    *,
    max_jobs: int = 100,
    lease_seconds: int = 300,
) -> list[WorkerResult]:
    """Drena jobs com savepoint por execução e commit independente por job.

    Uma falha ou bloqueio pertence ao job reivindicado. O restante da fila é
    independente e deve continuar sendo tentado; somente ``idle`` encerra o
    dreno antes do limite solicitado.
    """

    if max_jobs < 1:
        raise ValueError("max_jobs deve ser positivo")
    results: list[WorkerResult] = []
    for _ in range(max_jobs):
        try:
            result = run_worker_once(
                connection,
                tenant_id,
                worker_id,
                settings,
                kind,
                lease_seconds=lease_seconds,
            )
            connection.commit()
        except Exception as exc:
            connection.rollback()
            result = WorkerResult(kind, "failed", detail=str(exc)[:1000])
        results.append(result)
        if result.status == "idle":
            break
    return results
