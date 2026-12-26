from __future__ import annotations

from collections import Counter
from uuid import UUID

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict

from .tenant_context import CasesReadContext


class FileInventory(BaseModel):
    model_config = ConfigDict(extra="forbid")

    nome: str
    aceito: int
    enumerado: int
    falhou: int
    ilegivel: int


class PageInventory(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pendente: int
    processando: int
    pronta: int
    falhou: int
    ilegivel: int


class InventoryCompleteness(BaseModel):
    model_config = ConfigDict(extra="forbid")

    arquivos_contabilizados: int
    arquivos_total: int
    paginas_contabilizadas: int
    paginas_total: int


class InventoryResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    arquivos: list[FileInventory]
    paginas: PageInventory
    completude: InventoryCompleteness


router = APIRouter(prefix="/api/v1", tags=["inventário"])


@router.get("/casos/{case_id}/inventario", response_model=InventoryResponse)
def get_inventory(case_id: UUID, context: CasesReadContext) -> InventoryResponse:
    case_exists = context.connection.execute(
        """
        SELECT 1 FROM f102_cases
        WHERE id = %s
          AND tenant_id = current_setting('app.tenant_id', true)::uuid
          AND deleted_at IS NULL
        """,
        (case_id,),
    ).fetchone()
    if case_exists is None:
        raise HTTPException(status_code=404, detail="Caso não encontrado.")

    documents = context.connection.execute(
        """
        SELECT d.id, d.original_name, d.status
        FROM f201_documents AS d
        WHERE d.case_id = %s
          AND d.tenant_id = current_setting('app.tenant_id', true)::uuid
        ORDER BY d.created_at, d.id
        """,
        (case_id,),
    ).fetchall()
    pages = context.connection.execute(
        """
        SELECT p.document_id, p.status
        FROM f201_document_pages AS p
        JOIN f201_documents AS d ON d.id = p.document_id AND d.tenant_id = p.tenant_id
        WHERE d.case_id = %s
          AND p.tenant_id = current_setting('app.tenant_id', true)::uuid
        """,
        (case_id,),
    ).fetchall()

    page_statuses: Counter[str] = Counter(str(row[1]) for row in pages)
    files = [
        FileInventory(
            nome=str(name),
            aceito=1 if status == "aceito" else 0,
            enumerado=1 if status == "enumerado" else 0,
            falhou=1 if status == "falhou" else 0,
            ilegivel=1 if status == "ilegivel" else 0,
        )
        for _, name, status in documents
    ]

    counted_page_statuses = {"pronta", "falhou", "ilegivel"}
    counted_pages = sum(1 for _, status in pages if status in counted_page_statuses)
    counted_files = 0
    for document_id, _, status in documents:
        if status in {"falhou", "ilegivel"}:
            counted_files += 1
        elif status == "enumerado":
            document_pages = [row[1] for row in pages if row[0] == document_id]
            if document_pages and all(
                page_status in counted_page_statuses for page_status in document_pages
            ):
                counted_files += 1

    return InventoryResponse(
        arquivos=files,
        paginas=PageInventory(
            pendente=page_statuses["pendente"],
            processando=page_statuses["processando"],
            pronta=page_statuses["pronta"],
            falhou=page_statuses["falhou"],
            ilegivel=page_statuses["ilegivel"],
        ),
        completude=InventoryCompleteness(
            arquivos_contabilizados=counted_files,
            arquivos_total=len(documents),
            paginas_contabilizadas=counted_pages,
            paginas_total=len(pages),
        ),
    )
