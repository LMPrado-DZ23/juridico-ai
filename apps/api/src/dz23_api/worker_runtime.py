from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from time import sleep
from typing import Literal, TypeVar
from uuid import UUID

import psycopg

from .config import Settings
from .page_inventory import claim_page_inventory, enumerate_page_inventory, fail_page_inventory_job
from .page_processing import claim_page_processing, fail_page_processing_job, process_page_job
from .zip_extractor import extract_zip_job, reconcile_zip_artifacts
from .zip_jobs import claim_zip_job, fail_zip_job

JobKind = Literal["zip", "page_inventory", "page_processing"]
RunStatus = Literal["idle", "completed", "blocked", "failed"]
Claim = TypeVar("Claim")


class RetryableClaimError(Exception):
    """Falha transacional antes de iniciar qualquer processamento do job."""


def _claim_job(claim: Callable[..., Claim], *args: object) -> Claim:
    try:
        return claim(*args)
    except (psycopg.errors.SerializationFailure, psycopg.errors.DeadlockDetected) as exc:
        raise RetryableClaimError(str(exc)) from exc


@dataclass(frozen=True, slots=True)
class _WorkerContext:
    tenant_id: UUID
    user_id: str | None


def _read_worker_context(connection: psycopg.Connection, tenant_id: UUID) -> _WorkerContext:
    """Exige contexto previamente autorizado na conexão pelo chamador."""
    if connection.autocommit:
        raise ValueError("worker exige conexão com transação")
    row = connection.execute(
        "SELECT nullif(current_setting('app.tenant_id', true), ''), "
        "nullif(current_setting('app.user_id', true), '')"
    ).fetchone()
    if row is None or row[0] != str(tenant_id):
        raise ValueError("tenant do worker diverge do contexto autorizado")
    return _WorkerContext(tenant_id, row[1])


def _restore_worker_context(connection: psycopg.Connection, context: _WorkerContext) -> None:
    if connection.autocommit:
        raise ValueError("worker exige conexão com transação")
    connection.execute(
        "SELECT set_config('app.tenant_id', %s, true), set_config('app.user_id', %s, true)",
        (str(context.tenant_id), context.user_id or ""),
    )


@dataclass(frozen=True, slots=True)
class WorkerResult:
    kind: JobKind
    status: RunStatus
    job_id: UUID | None = None
    detail: str | None = None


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

    _read_worker_context(connection, tenant_id)
    if kind == "zip":
        job = _claim_job(claim_zip_job, connection, tenant_id, worker_id, lease_seconds)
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
        job = _claim_job(claim_page_inventory, connection, tenant_id, worker_id, lease_seconds)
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
    job = _claim_job(claim_page_processing, connection, tenant_id, worker_id, lease_seconds)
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
    if lease_seconds <= 0:
        raise ValueError("lease_seconds deve ser positivo")
    context = _read_worker_context(connection, tenant_id)
    results: list[WorkerResult] = []
    for _ in range(max_jobs):
        for attempt in range(3):
            try:
                _restore_worker_context(connection, context)
                result = run_worker_once(
                    connection,
                    tenant_id,
                    worker_id,
                    settings,
                    kind,
                    lease_seconds=lease_seconds,
                )
            except RetryableClaimError as exc:
                connection.rollback()
                if attempt < 2:
                    sleep(0.05 * (2**attempt))
                    continue
                results.append(WorkerResult(kind, "failed", detail=str(exc)[:1000]))
                return results
            except Exception as exc:
                connection.rollback()
                results.append(WorkerResult(kind, "failed", detail=str(exc)[:1000]))
                return results
            try:
                connection.commit()
            except Exception as exc:
                # O resultado do commit pode ser desconhecido. Não repetir o trabalho.
                connection.rollback()
                results.append(
                    WorkerResult(kind, "failed", detail=f"Commit não confirmado: {exc}"[:1000])
                )
                return results
            if kind == "zip":
                # A limpeza consulta apenas estado já confirmado em outra transação.
                try:
                    _restore_worker_context(connection, context)
                    reconcile_zip_artifacts(connection, tenant_id, settings)
                    connection.commit()
                except Exception as exc:
                    connection.rollback()
                    results.append(result)
                    results.append(
                        WorkerResult(
                            kind, "failed", detail=f"Reconciliação ZIP pendente: {exc}"[:1000]
                        )
                    )
                    return results
            break
        results.append(result)
        if result.status == "idle":
            break
    return results
