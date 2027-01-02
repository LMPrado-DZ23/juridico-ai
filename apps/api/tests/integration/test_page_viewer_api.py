from __future__ import annotations

from pathlib import Path
from uuid import UUID, uuid4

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
def page_viewer_database(f102_database: None) -> tuple[UUID, UUID, UUID, UUID]:  # noqa: F811
    migration_root = Path(__file__).parents[2] / "migrations"
    case_ids: dict[UUID, UUID] = {}
    document_ids: dict[UUID, UUID] = {}
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute((migration_root / "006_f2_01_documents_inventory.up.sql").read_text())
        conn.execute((migration_root / "013_f2_09_selective_page_processing.up.sql").read_text())
        conn.execute("GRANT SELECT ON f201_documents, f201_document_pages TO dz23_f102_app")

        for tenant_id in (TENANT_A, TENANT_B):
            case_id = conn.execute(
                "SELECT id FROM f102_cases WHERE tenant_id = %s ORDER BY id LIMIT 1",
                (tenant_id,),
            ).fetchone()[0]
            document_id = uuid4()
            conn.execute(
                """
                INSERT INTO f201_documents (
                    id, tenant_id, case_id, original_name, status, size_bytes
                )
                VALUES (%s, %s, %s, %s, 'enumerado', 42)
                """,
                (document_id, tenant_id, case_id, f"autos-{tenant_id}.pdf"),
            )
            conn.execute(
                """
                INSERT INTO f201_document_pages (
                    id, tenant_id, document_id, page_number, status,
                    text_content, text_source, ocr_confidence
                ) VALUES (%s, %s, %s, 1, 'pronta', %s, 'text_layer', 1)
                """,
                (uuid4(), tenant_id, document_id, f"conteudo-sintetico-{tenant_id}"),
            )
            case_ids[tenant_id] = case_id
            document_ids[tenant_id] = document_id

    yield case_ids[TENANT_A], document_ids[TENANT_A], case_ids[TENANT_B], document_ids[TENANT_B]

    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS f201_document_pages CASCADE")
        conn.execute("DROP TABLE IF EXISTS f201_documents CASCADE")


def test_page_viewer_reads_only_the_authenticated_tenant(page_viewer_database):
    case_a, document_a, case_b, document_b = page_viewer_database
    headers = _headers(subject="user-a", tenant_id=TENANT_A)

    visible = _client().get(
        f"/api/v1/casos/{case_a}/documentos/{document_a}/paginas/1", headers=headers
    )
    assert visible.status_code == 200
    assert visible.json()["text_content"] == f"conteudo-sintetico-{TENANT_A}"

    cross_tenant = _client().get(
        f"/api/v1/casos/{case_b}/documentos/{document_b}/paginas/1", headers=headers
    )
    assert cross_tenant.status_code == 404
    assert cross_tenant.json()["code"] == "resource_not_found"


def test_page_viewer_rejects_document_from_another_case(page_viewer_database):
    case_a, _document_a, _case_b, document_b = page_viewer_database
    response = _client().get(
        f"/api/v1/casos/{case_a}/documentos/{document_b}/paginas/1",
        headers=_headers(subject="user-a", tenant_id=TENANT_A),
    )
    assert response.status_code == 404


def test_page_viewer_requires_case_read_scope(page_viewer_database):
    case_a, document_a, _case_b, _document_b = page_viewer_database
    response = _client().get(
        f"/api/v1/casos/{case_a}/documentos/{document_a}/paginas/1",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert response.status_code == 403
    assert response.json()["code"] == "insufficient_permission"


def test_page_search_does_not_cross_tenant_or_allow_portal_reader(page_viewer_database):
    case_a, _document_a, _case_b, _document_b = page_viewer_database

    hidden = _client().post(
        f"/api/v1/casos/{case_a}/visualizador/busca",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
        json={"termo": "conteudo-sintetico"},
    )
    assert hidden.status_code == 403
    assert hidden.json()["code"] == "insufficient_permission"

    visible = _client().post(
        f"/api/v1/casos/{case_a}/visualizador/busca",
        headers=_headers(subject="user-a", tenant_id=TENANT_A),
        json={"termo": str(TENANT_B)},
    )
    assert visible.status_code == 200
    assert visible.json() == {"items": [], "total": 0}
