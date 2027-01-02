from __future__ import annotations

from pathlib import Path
from uuid import uuid4

import psycopg
import pytest
from test_cases_api import (  # noqa: F401
    TENANT_A,
    TENANT_B,
    _admin_url,
    _client,
    _headers,
    f102_database,
)

pytestmark = pytest.mark.integration


@pytest.fixture(scope="module")
def inventory_database(f102_database: None) -> None:  # noqa: F811
    migration = Path(__file__).parents[2] / "migrations/006_f2_01_documents_inventory.up.sql"
    case_a = None
    case_b = None
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute(migration.read_text(encoding="utf-8"))
        conn.execute("ALTER TABLE f201_document_pages ADD COLUMN IF NOT EXISTS text_content text")
        conn.execute("GRANT SELECT, INSERT ON f201_documents, f201_document_pages TO dz23_f102_app")
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s ORDER BY id LIMIT 1", (TENANT_A,)
        ).fetchone()[0]
        case_b = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s ORDER BY id LIMIT 1", (TENANT_B,)
        ).fetchone()[0]
        document_a = uuid4()
        document_b = uuid4()
        conn.execute(
            """
            INSERT INTO f201_documents (id, tenant_id, case_id, original_name, status, size_bytes)
            VALUES (%s, %s, %s, 'peticao-a.pdf', 'enumerado', 100),
                   (%s, %s, %s, 'segredo-b.pdf', 'enumerado', 100)
            """,
            (document_a, TENANT_A, case_a, document_b, TENANT_B, case_b),
        )
        conn.execute(
            """
            INSERT INTO f201_document_pages (id, tenant_id, document_id, page_number, status)
            VALUES (%s, %s, %s, 1, 'pronta'),
                   (%s, %s, %s, 2, 'pendente'),
                   (%s, %s, %s, 1, 'pronta')
            """,
            (
                uuid4(),
                TENANT_A,
                document_a,
                uuid4(),
                TENANT_A,
                document_a,
                uuid4(),
                TENANT_B,
                document_b,
            ),
        )
    yield
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS f201_document_pages CASCADE")
        conn.execute("DROP TABLE IF EXISTS f201_documents CASCADE")


def test_inventory_is_tenant_scoped_and_reports_incomplete_pages(inventory_database: None):
    case_id = _case_id(TENANT_A)
    response = _client().get(
        f"/api/v1/casos/{case_id}/inventario",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="casos:read"),
    )
    assert response.status_code == 200
    body = response.json()
    assert body["arquivos"] == [
        {
            "nome": "peticao-a.pdf",
            "aceito": 0,
            "enumerado": 1,
            "falhou": 0,
            "ilegivel": 0,
            "classificacao_sugerida": "peticao",
        }
    ]
    assert body["paginas"] == {
        "pendente": 1,
        "processando": 0,
        "pronta": 1,
        "falhou": 0,
        "ilegivel": 0,
    }
    assert body["completude"] == {
        "arquivos_contabilizados": 0,
        "arquivos_total": 1,
        "paginas_contabilizadas": 1,
        "paginas_total": 2,
    }
    assert body["liberacao"] == {
        "pode_liberar_ato": False,
        "bloqueios": [
            "1 arquivo(s) ainda não contabilizado(s)",
            "1 página(s) ainda não contabilizada(s)",
            "há páginas aguardando processamento",
        ],
        "arquivos_nao_lidos": 1,
        "paginas_nao_contabilizadas": 1,
    }


def test_inventory_rejects_cross_tenant_case_lookup(inventory_database: None):
    case_id = _case_id(TENANT_B)
    response = _client().get(
        f"/api/v1/casos/{case_id}/inventario",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="casos:read"),
    )
    assert response.status_code == 404


def test_inventory_reports_unlocated_reference_and_does_not_count_failure(
    inventory_database: None,
):
    case_id = _case_id(TENANT_A)
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        document_id = conn.execute(
            "SELECT id FROM f201_documents WHERE tenant_id = %s AND case_id = %s",
            (TENANT_A, case_id),
        ).fetchone()[0]
        conn.execute(
            "UPDATE f201_document_pages SET text_content = %s "
            "WHERE document_id = %s AND page_number = 1",
            ("PETIÇÃO\nConforme Anexo 7.", document_id),
        )
        conn.execute(
            "UPDATE f201_document_pages SET status = 'falhou' "
            "WHERE document_id = %s AND page_number = 2",
            (document_id,),
        )
    try:
        response = _client().get(
            f"/api/v1/casos/{case_id}/inventario",
            headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="casos:read"),
        )
        assert response.status_code == 200
        body = response.json()
        assert body["referencias_nao_localizadas"] == [
            {"documento_origem": str(document_id), "pagina": 1, "referencia": "Anexo 7"}
        ]
        assert body["completude"]["paginas_contabilizadas"] == 1
        assert body["completude"]["arquivos_contabilizados"] == 0
        assert body["liberacao"]["pode_liberar_ato"] is False
    finally:
        with psycopg.connect(_admin_url(), autocommit=True) as conn:
            conn.execute(
                "UPDATE f201_document_pages SET text_content = NULL WHERE document_id = %s",
                (document_id,),
            )
            conn.execute(
                "UPDATE f201_document_pages SET status = 'pendente' "
                "WHERE document_id = %s AND page_number = 2",
                (document_id,),
            )


def _case_id(tenant_id):
    with psycopg.connect(_admin_url()) as conn:
        return conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s ORDER BY id LIMIT 1", (tenant_id,)
        ).fetchone()[0]
