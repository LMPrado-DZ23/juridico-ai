from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path, PurePosixPath

import psycopg
from pypdf import PdfReader

from .config import Settings
from .page_processing import enqueue_page_processing


class PageInventoryUnsupported(RuntimeError):
    """The configured storage or document format has no safe enumerator."""


@dataclass(frozen=True, slots=True)
class PageJobClaim:
    job_id: uuid.UUID
    document_id: uuid.UUID
    fencing_token: int
    lease_until: datetime


def enqueue_page_inventory(
    connection: psycopg.Connection, tenant_id: uuid.UUID, document_id: uuid.UUID
) -> uuid.UUID:
    job_id = uuid.uuid4()
    row = connection.execute(
        """
        INSERT INTO f207_page_inventory_jobs (id, tenant_id, document_id)
        VALUES (%s, %s, %s)
        ON CONFLICT (tenant_id, document_id)
        DO NOTHING
        RETURNING id
        """,
        (job_id, tenant_id, document_id),
    ).fetchone()
    if row is None:
        row = connection.execute(
            "SELECT id FROM f207_page_inventory_jobs WHERE tenant_id = %s AND document_id = %s",
            (tenant_id, document_id),
        ).fetchone()
    if row is None:
        raise ValueError("tarefa de inventário não encontrada após enfileiramento")
    return row[0]


def claim_page_inventory(
    connection: psycopg.Connection,
    tenant_id: uuid.UUID,
    worker_id: str,
    lease_seconds: int = 300,
) -> PageJobClaim | None:
    until = datetime.now(UTC) + timedelta(seconds=lease_seconds)
    row = connection.execute(
        """
        SELECT id, document_id, fencing_token
        FROM f207_page_inventory_jobs
        WHERE tenant_id = %s
          AND (state = 'pending' OR (state = 'leased' AND lease_until <= clock_timestamp()))
        ORDER BY created_at, id
        FOR UPDATE SKIP LOCKED
        LIMIT 1
        """,
        (tenant_id,),
    ).fetchone()
    if row is None:
        return None
    updated = connection.execute(
        """
        UPDATE f207_page_inventory_jobs
        SET state = 'leased', worker_id = %s, lease_until = %s,
            fencing_token = fencing_token + 1, attempts = attempts + 1,
            last_error = NULL
        WHERE id = %s AND tenant_id = %s
        RETURNING id, document_id, fencing_token, lease_until
        """,
        (worker_id, until, row[0], tenant_id),
    ).fetchone()
    assert updated is not None
    return PageJobClaim(updated[0], updated[1], updated[2], updated[3])


def _local_document_path(settings: Settings, tenant_id: uuid.UUID, storage_key: str) -> Path:
    parts = PurePosixPath(storage_key).parts
    if len(parts) < 3 or parts[0] != str(tenant_id):
        raise ValueError("storage_key fora do prefixo do tenant")
    root = (settings.upload_root / str(tenant_id)).resolve()
    path = settings.upload_root / str(tenant_id) / parts[1] / "object"
    if root not in path.resolve().parents:
        raise ValueError("objeto fora da raiz do tenant")
    return path


def _page_count(path: Path, original_name: str) -> int:
    suffix = Path(original_name).suffix.lower()
    if suffix in {".tif", ".tiff", ".jpg", ".jpeg", ".png"}:
        return 1
    if suffix in {".pdf", ".pdfa"}:
        reader = PdfReader(str(path), strict=False)
        if reader.is_encrypted:
            raise ValueError("PDF criptografado não pode ser enumerado automaticamente")
        return len(reader.pages)
    raise PageInventoryUnsupported(f"formato sem enumerador de páginas: {suffix}")


def enumerate_page_inventory(
    connection: psycopg.Connection,
    tenant_id: uuid.UUID,
    job: PageJobClaim,
    settings: Settings,
) -> int:
    document = connection.execute(
        """
        SELECT original_name, storage_key
        FROM f201_documents
        WHERE tenant_id = %s AND id = %s
        """,
        (tenant_id, job.document_id),
    ).fetchone()
    if document is None:
        raise ValueError("documento da enumeração não encontrado")
    session = connection.execute(
        """
        SELECT storage_backend FROM f202_upload_sessions
        WHERE tenant_id = %s AND document_id = %s
        ORDER BY created_at DESC LIMIT 1
        """,
        (tenant_id, job.document_id),
    ).fetchone()
    if session is None or session[0] != "local":
        raise PageInventoryUnsupported("enumeração remota exige reader seguro de objeto")

    pages = _page_count(_local_document_path(settings, tenant_id, document[1]), document[0])
    # Savepoint quando há transação externa: capturar a exceção no chamador
    # não pode confirmar somente parte das páginas/tarefas.
    with connection.transaction():
        owned = connection.execute(
            """
            SELECT id FROM f207_page_inventory_jobs
            WHERE id = %s AND tenant_id = %s AND document_id = %s
              AND state = 'leased' AND fencing_token = %s
              AND lease_until > clock_timestamp()
            FOR UPDATE
            """,
            (job.job_id, tenant_id, job.document_id, job.fencing_token),
        ).fetchone()
        if owned is None:
            raise ValueError("lease de enumeração inválido antes da publicação")
        if pages == 0:
            connection.execute(
                "UPDATE f201_documents SET status = 'falhou' WHERE tenant_id = %s AND id = %s",
                (tenant_id, job.document_id),
            )
        else:
            for page_number in range(1, pages + 1):
                connection.execute(
                    """
                    INSERT INTO f201_document_pages
                        (id, tenant_id, document_id, page_number, status)
                    VALUES (%s, %s, %s, %s, 'pendente')
                    ON CONFLICT (document_id, page_number) DO NOTHING
                    """,
                    (uuid.uuid4(), tenant_id, job.document_id, page_number),
                )
                page = connection.execute(
                    "SELECT id FROM f201_document_pages "
                    "WHERE tenant_id = %s AND document_id = %s AND page_number = %s",
                    (tenant_id, job.document_id, page_number),
                ).fetchone()
                if page is None:
                    raise ValueError("página não encontrada ao criar tarefa de leitura")
                enqueue_page_processing(connection, tenant_id, page[0])
            connection.execute(
                "UPDATE f201_documents SET status = 'enumerado' WHERE tenant_id = %s AND id = %s",
                (tenant_id, job.document_id),
            )
        updated = connection.execute(
            """
            UPDATE f207_page_inventory_jobs
            SET state = 'completed', completed_at = now(), lease_until = NULL
            WHERE id = %s AND tenant_id = %s AND state = 'leased'
              AND fencing_token = %s AND lease_until > clock_timestamp()
            RETURNING id
            """,
            (job.job_id, tenant_id, job.fencing_token),
        ).fetchone()
        if updated is None:
            raise ValueError("lease de enumeração expirou antes da publicação")
        return pages
