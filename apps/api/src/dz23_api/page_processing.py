from __future__ import annotations

import tempfile
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path, PurePosixPath

import psycopg
from pypdf import PdfReader

from .config import Settings
from .ocr import TesseractOcrEngine
from .pdf_render import render_pdf_page
from .tenant_context import TenantContext

TEXT_LAYER_MIN_CHARS = 20


class PageProcessingUnsupported(RuntimeError):
    """The page cannot be processed by the configured local reader."""


@dataclass(frozen=True, slots=True)
class PageProcessingClaim:
    job_id: uuid.UUID
    page_id: uuid.UUID
    document_id: uuid.UUID
    page_number: int
    mode: str
    fencing_token: int
    lease_until: datetime


def select_processing_mode(text: str | None) -> str:
    """Choose OCR only when a reliable text layer is not present."""

    normalized = " ".join((text or "").split())
    return "text_layer" if len(normalized) >= TEXT_LAYER_MIN_CHARS else "ocr"


def enqueue_page_processing(
    connection: psycopg.Connection, tenant_id: uuid.UUID, page_id: uuid.UUID
) -> uuid.UUID:
    job_id = uuid.uuid4()
    row = connection.execute(
        """
        INSERT INTO f208_page_processing_jobs (id, tenant_id, page_id, mode)
        VALUES (%s, %s, %s, 'ocr')
        ON CONFLICT (tenant_id, page_id) DO NOTHING
        RETURNING id
        """,
        (job_id, tenant_id, page_id),
    ).fetchone()
    if row is None:
        row = connection.execute(
            "SELECT id FROM f208_page_processing_jobs WHERE tenant_id = %s AND page_id = %s",
            (tenant_id, page_id),
        ).fetchone()
    if row is None:
        raise ValueError("tarefa de leitura não encontrada após enfileiramento")
    return row[0]


@dataclass(frozen=True, slots=True)
class PageReconciliationResult:
    examined: int
    created: int


def reconcile_page_processing(
    context: TenantContext, document_id: uuid.UUID, *, batch_size: int = 100
) -> PageReconciliationResult:
    """Recupera um lote de páginas pendentes sem tarefa, no contexto autenticado.

    Não faz commit da transação do chamador, nem reativa tarefas existentes.
    Resultado vazio pode indicar páginas bloqueadas por outro reconciliador;
    o executor deve voltar a consultar em outro ciclo.
    """
    if type(batch_size) is not int or not 1 <= batch_size <= 1000:
        raise ValueError("lote de reconciliação deve estar entre 1 e 1000")
    if "casos:write" not in context.scopes:
        raise PermissionError("reconciliação exige permissão de escrita no caso")
    connection = context.connection
    with connection.transaction():
        identity = connection.execute(
            "SELECT current_setting('app.tenant_id', true), current_setting('app.user_id', true)"
        ).fetchone()
        if identity != (str(context.tenant_id), context.subject):
            raise PermissionError("contexto autenticado diverge da transação")
        membership = connection.execute(
            "SELECT 1 FROM f102_memberships WHERE tenant_id = %s AND user_id = %s "
            "AND is_active AND role IN ('advogado', 'admin_empresa')",
            (context.tenant_id, context.subject),
        ).fetchone()
        if membership is None:
            raise PermissionError("associação ativa com escrita necessária")
        pages = connection.execute(
            """
            SELECT p.id FROM f201_document_pages AS p
            JOIN f201_documents AS d ON d.tenant_id = p.tenant_id AND d.id = p.document_id
            WHERE p.tenant_id = %s AND p.document_id = %s
              AND p.status = 'pendente' AND d.status = 'enumerado'
              AND NOT EXISTS (
                  SELECT 1 FROM f208_page_processing_jobs AS j
                  WHERE j.tenant_id = p.tenant_id AND j.page_id = p.id
              )
            ORDER BY p.page_number, p.id
            LIMIT %s
            FOR UPDATE OF p SKIP LOCKED
            """,
            (context.tenant_id, document_id, batch_size),
        ).fetchall()
        created = 0
        for (page_id,) in pages:
            created += connection.execute(
                """
                INSERT INTO f208_page_processing_jobs (id, tenant_id, page_id, mode)
                VALUES (%s, %s, %s, 'ocr')
                ON CONFLICT (tenant_id, page_id) DO NOTHING
                """,
                (uuid.uuid4(), context.tenant_id, page_id),
            ).rowcount
        return PageReconciliationResult(examined=len(pages), created=created)


def claim_page_processing(
    connection: psycopg.Connection,
    tenant_id: uuid.UUID,
    worker_id: str,
    lease_seconds: int = 300,
) -> PageProcessingClaim | None:
    until = datetime.now(UTC) + timedelta(seconds=lease_seconds)
    row = connection.execute(
        """
        SELECT j.id, j.page_id, p.document_id, p.page_number, j.mode, j.fencing_token
        FROM f208_page_processing_jobs AS j
        JOIN f201_document_pages AS p
          ON p.tenant_id = j.tenant_id AND p.id = j.page_id
        WHERE j.tenant_id = %s AND p.status = 'pendente'
          AND (j.state = 'pending' OR (j.state = 'leased' AND j.lease_until <= clock_timestamp()))
        ORDER BY j.created_at, j.id
        FOR UPDATE OF j, p SKIP LOCKED
        LIMIT 1
        """,
        (tenant_id,),
    ).fetchone()
    if row is None:
        return None
    updated = connection.execute(
        """
        UPDATE f208_page_processing_jobs
        SET state = 'leased', worker_id = %s, lease_until = %s,
            fencing_token = fencing_token + 1, attempts = attempts + 1,
            last_error = NULL
        WHERE id = %s AND tenant_id = %s
        RETURNING fencing_token, lease_until
        """,
        (worker_id, until, row[0], tenant_id),
    ).fetchone()
    assert updated is not None
    return PageProcessingClaim(row[0], row[1], row[2], row[3], row[4], updated[0], updated[1])


def _local_document_path(settings: Settings, tenant_id: uuid.UUID, storage_key: str) -> Path:
    parts = PurePosixPath(storage_key).parts
    if len(parts) < 3 or parts[0] != str(tenant_id):
        raise ValueError("storage_key fora do prefixo do tenant")
    root = (settings.upload_root / str(tenant_id)).resolve()
    path = settings.upload_root / str(tenant_id) / parts[1] / "object"
    if root not in path.resolve().parents:
        raise ValueError("objeto fora da raiz do tenant")
    return path


def _read_text_layer(path: Path, original_name: str, page_number: int) -> str:
    if Path(original_name).suffix.lower() not in {".pdf", ".pdfa"}:
        raise PageProcessingUnsupported("camada de texto local suportada apenas em PDF")
    reader = PdfReader(str(path), strict=False)
    if reader.is_encrypted:
        raise PageProcessingUnsupported("PDF criptografado exige processamento autorizado")
    return (reader.pages[page_number - 1].extract_text() or "").strip()


def process_page_job(
    connection: psycopg.Connection,
    tenant_id: uuid.UUID,
    job: PageProcessingClaim,
    settings: Settings,
) -> str:
    document = connection.execute(
        """
        SELECT d.original_name, d.storage_key
        FROM f201_documents AS d
        WHERE d.tenant_id = %s AND d.id = %s
        """,
        (tenant_id, job.document_id),
    ).fetchone()
    if document is None:
        raise ValueError("documento da página não encontrado")
    session = connection.execute(
        """
        SELECT storage_backend FROM f202_upload_sessions
        WHERE tenant_id = %s AND document_id = %s
        ORDER BY created_at DESC LIMIT 1
        """,
        (tenant_id, job.document_id),
    ).fetchone()
    if session is None or session[0] != "local":
        raise PageProcessingUnsupported("processamento remoto exige reader seguro de objeto")

    # A página e a transição da tarefa são uma unidade: inclusive quando
    # o chamador captura uma falha e confirma sua transação externa.
    # O claim não muda a página para processando. Só pendente é elegível;
    # revalidar e bloquear ambas as linhas preserva decisões feitas após o claim.
    with connection.transaction():
        owned = connection.execute(
            """
            SELECT j.id FROM f208_page_processing_jobs AS j
            JOIN f201_document_pages AS p ON p.tenant_id = j.tenant_id AND p.id = j.page_id
            WHERE j.id = %s AND j.tenant_id = %s AND j.page_id = %s
              AND p.document_id = %s AND p.page_number = %s
              AND p.status = 'pendente'
              AND j.state = 'leased' AND j.fencing_token = %s
              AND j.lease_until > clock_timestamp()
            FOR UPDATE OF j, p
            """,
            (
                job.job_id,
                tenant_id,
                job.page_id,
                job.document_id,
                job.page_number,
                job.fencing_token,
            ),
        ).fetchone()
        if owned is None:
            raise ValueError("lease inválido ou estado da página alterado antes da leitura")
        text = _read_text_layer(
            _local_document_path(settings, tenant_id, document[1]), document[0], job.page_number
        )
        mode = select_processing_mode(text)
        if mode == "ocr":
            if not settings.ocr_tesseract_binary:
                blocked = connection.execute(
                    """
                    UPDATE f208_page_processing_jobs
                    SET state = 'blocked_ocr', lease_until = NULL,
                        last_error = 'OCR engine não configurado; página permanece pendente'
                    WHERE id = %s AND tenant_id = %s AND state = 'leased'
                      AND fencing_token = %s AND lease_until > clock_timestamp()
                    RETURNING id
                    """,
                    (job.job_id, tenant_id, job.fencing_token),
                ).fetchone()
                if blocked is None:
                    raise ValueError("lease de processamento inválido ao registrar OCR bloqueado")
                return "blocked_ocr"
            source_path = _local_document_path(settings, tenant_id, document[1])
            image_suffixes = {".tif", ".tiff", ".jpg", ".jpeg", ".png"}
            rendered_path = None
            if Path(document[0]).suffix.lower() in image_suffixes:
                ocr_path = source_path
            else:
                with tempfile.TemporaryDirectory(prefix="dz23-ocr-") as temp_dir:
                    rendered = render_pdf_page(
                        source_path,
                        job.page_number,
                        Path(temp_dir),
                        dpi=settings.pdf_render_dpi,
                        max_pixels=settings.pdf_render_max_pixels,
                    )
                    rendered_path = rendered.path
                    result = TesseractOcrEngine(
                        settings.ocr_tesseract_binary,
                        settings.ocr_timeout_seconds,
                        settings.ocr_max_output_bytes,
                    ).recognize(rendered_path)
            if rendered_path is None:
                result = TesseractOcrEngine(
                    settings.ocr_tesseract_binary,
                    settings.ocr_timeout_seconds,
                    settings.ocr_max_output_bytes,
                ).recognize(ocr_path)
            low_confidence = (
                result.confidence is None or result.confidence < settings.ocr_min_confidence
            )
            published = connection.execute(
                """
                UPDATE f201_document_pages
                SET status = %s, text_content = %s, text_source = 'ocr',
                    ocr_confidence = %s, processed_at = clock_timestamp(), processing_error = %s
                WHERE id = %s AND tenant_id = %s
                  AND document_id = %s AND page_number = %s
                  AND status = 'pendente'
                """,
                (
                    "ilegivel" if low_confidence else "pronta",
                    result.text,
                    result.confidence,
                    "confiança OCR abaixo do limiar" if low_confidence else None,
                    job.page_id,
                    tenant_id,
                    job.document_id,
                    job.page_number,
                ),
            ).rowcount
            if published != 1:
                raise ValueError("página não encontrada ao publicar OCR")
            updated = connection.execute(
                """
                UPDATE f208_page_processing_jobs
                SET state = 'completed', completed_at = clock_timestamp(), lease_until = NULL
                WHERE id = %s AND tenant_id = %s AND state = 'leased'
                  AND fencing_token = %s AND lease_until > clock_timestamp()
                RETURNING id
                """,
                (job.job_id, tenant_id, job.fencing_token),
            ).fetchone()
            if updated is None:
                raise ValueError("lease OCR expirou antes da publicação")
            return "completed"
        updated = connection.execute(
            """
            UPDATE f201_document_pages
            SET status = 'pronta', text_content = %s, text_source = 'text_layer',
                ocr_confidence = 1, processed_at = clock_timestamp(), processing_error = NULL
            WHERE id = %s AND tenant_id = %s
              AND document_id = %s AND page_number = %s
              AND status = 'pendente'
            """,
            (text, job.page_id, tenant_id, job.document_id, job.page_number),
        ).rowcount
        if updated != 1:
            raise ValueError("página não encontrada ao publicar camada de texto")
        completed = connection.execute(
            """
            UPDATE f208_page_processing_jobs
            SET state = 'completed', completed_at = clock_timestamp(), lease_until = NULL
            WHERE id = %s AND tenant_id = %s AND state = 'leased'
              AND fencing_token = %s AND lease_until > clock_timestamp()
            RETURNING id
            """,
            (job.job_id, tenant_id, job.fencing_token),
        ).fetchone()
        if completed is None:
            raise ValueError("lease de processamento expirou antes da publicação")
        return "completed"
