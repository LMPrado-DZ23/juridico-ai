from __future__ import annotations

from collections import Counter
from uuid import UUID

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict

from .inventory_analysis import classify_document, missing_references
from .tenant_context import CasesReadContext


class FileInventory(BaseModel):
    model_config = ConfigDict(extra="forbid")

    nome: str
    aceito: int
    enumerado: int
    falhou: int
    ilegivel: int
    classificacao_sugerida: str


class MissingReference(BaseModel):
    model_config = ConfigDict(extra="forbid")

    documento_origem: UUID
    pagina: int
    referencia: str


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


class InventoryGate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pode_liberar_ato: bool
    bloqueios: list[str]
    arquivos_nao_lidos: int
    paginas_nao_contabilizadas: int


class InventoryResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    arquivos: list[FileInventory]
    paginas: PageInventory
    completude: InventoryCompleteness
    liberacao: InventoryGate
    referencias_nao_localizadas: list[MissingReference]


router = APIRouter(prefix="/api/v1", tags=["inventário"])


def evaluate_inventory_gate(
    *,
    arquivos_contabilizados: int,
    arquivos_total: int,
    paginas_contabilizadas: int,
    paginas_total: int,
    paginas_prontas: int,
    paginas_pendentes: int,
    paginas_processando: int,
    paginas_falhas: int,
) -> InventoryGate:
    bloqueios: list[str] = []
    arquivos_nao_lidos = max(0, arquivos_total - arquivos_contabilizados)
    paginas_nao_contabilizadas = max(0, paginas_total - paginas_contabilizadas)
    if arquivos_nao_lidos:
        bloqueios.append(f"{arquivos_nao_lidos} arquivo(s) ainda não contabilizado(s)")
    if paginas_nao_contabilizadas:
        bloqueios.append(f"{paginas_nao_contabilizadas} página(s) ainda não contabilizada(s)")
    if paginas_pendentes or paginas_processando:
        bloqueios.append("há páginas aguardando processamento")
    if paginas_falhas:
        bloqueios.append("há páginas falhas ou ilegíveis sem aceite de inventário")
    if paginas_prontas == 0:
        bloqueios.append("nenhuma página pronta para leitura")
    return InventoryGate(
        pode_liberar_ato=not bloqueios,
        bloqueios=bloqueios,
        arquivos_nao_lidos=arquivos_nao_lidos,
        paginas_nao_contabilizadas=paginas_nao_contabilizadas,
    )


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
        ORDER BY p.document_id, p.page_number
        """,
        (case_id,),
    ).fetchall()

    page_statuses: Counter[str] = Counter(str(row[1]) for row in pages)
    first_pages: dict[UUID, str] = {}
    with context.connection.cursor(name="dz23_inventory_text") as cursor:
        cursor.execute(
            """
            SELECT p.document_id, p.page_number, p.text_content
            FROM f201_document_pages AS p
            JOIN f201_documents AS d ON d.id = p.document_id AND d.tenant_id = p.tenant_id
            WHERE d.case_id = %s AND p.tenant_id = current_setting('app.tenant_id', true)::uuid
              AND p.status = 'pronta' AND p.text_content IS NOT NULL
            ORDER BY p.document_id, p.page_number
            """,
            (case_id,),
        )

        def text_pages():
            for doc_id, number, text in cursor:
                if number == 1:
                    first_pages[doc_id] = text[:300]
                yield doc_id, number, text

        references = missing_references(
            [(doc_id, str(name)) for doc_id, name, _ in documents], text_pages()
        )
    files = [
        FileInventory(
            nome=str(name),
            aceito=1 if status == "aceito" else 0,
            enumerado=1 if status == "enumerado" else 0,
            falhou=1 if status == "falhou" else 0,
            ilegivel=1 if status == "ilegivel" else 0,
            classificacao_sugerida=classify_document(str(name), first_pages.get(document_id)),
        )
        for document_id, name, status in documents
    ]

    # Falhas só contam após aceite específico, ainda sem registro nesta fatia.
    counted_page_statuses = {"pronta"}
    counted_pages = sum(1 for _, status in pages if status in counted_page_statuses)
    page_totals = Counter(doc_id for doc_id, _ in pages)
    ready_totals = Counter(doc_id for doc_id, status in pages if status in counted_page_statuses)
    counted_files = 0
    for document_id, _, status in documents:
        if status == "enumerado":
            if page_totals[document_id] and ready_totals[document_id] == page_totals[document_id]:
                counted_files += 1

    completeness = InventoryCompleteness(
        arquivos_contabilizados=counted_files,
        arquivos_total=len(documents),
        paginas_contabilizadas=counted_pages,
        paginas_total=len(pages),
    )
    liberation = evaluate_inventory_gate(
        arquivos_contabilizados=completeness.arquivos_contabilizados,
        arquivos_total=completeness.arquivos_total,
        paginas_contabilizadas=completeness.paginas_contabilizadas,
        paginas_total=completeness.paginas_total,
        paginas_prontas=page_statuses["pronta"],
        paginas_pendentes=page_statuses["pendente"],
        paginas_processando=page_statuses["processando"],
        paginas_falhas=page_statuses["falhou"] + page_statuses["ilegivel"],
    )
    return InventoryResponse(
        arquivos=files,
        paginas=PageInventory(
            pendente=page_statuses["pendente"],
            processando=page_statuses["processando"],
            pronta=page_statuses["pronta"],
            falhou=page_statuses["falhou"],
            ilegivel=page_statuses["ilegivel"],
        ),
        completude=completeness,
        liberacao=liberation,
        referencias_nao_localizadas=[
            MissingReference(documento_origem=doc_id, pagina=number, referencia=reference)
            for doc_id, number, reference in references
        ],
    )
