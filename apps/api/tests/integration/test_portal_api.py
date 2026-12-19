"""Testes de integração do Portal do Cliente (F1-10-C).

Dependências explícitas desta fatia:

* PostgreSQL real configurado por ``DZ23_TEST_DATABASE_URL`` (ou
  ``DZ23_TEST_ADMIN_DATABASE_URL``), conforme ``test_cases_api.py``;
* o fixture ``f102_database`` e os helpers dessa suíte, que criam o domínio
  sintético de tenants, memberships e casos;
* a migração ``004_f1_10_portal_access.up.sql``;
* o contrato de produção ``GET /api/v1/portal/resumo`` e
  ``GET /api/v1/portal/processos``.

Os testes não criam endpoints, não alteram produção e não usam mocks para
provar isolamento. A fixture local apenas acrescenta dados sintéticos do
vínculo de Portal ao banco efêmero já criado pela fixture existente.
"""

from __future__ import annotations

from pathlib import Path
from uuid import uuid4

import psycopg
import pytest
from test_cases_api import (  # noqa: F401 - fixture importada para o pytest
    TENANT_A,
    TENANT_B,
    _admin_url,
    _client,
    _headers,
    f102_database,
)

pytestmark = pytest.mark.integration


@pytest.fixture(scope="module")
def f103_portal_database(f102_database: None) -> None:  # noqa: F811
    """Estende o banco sintético existente com o vínculo do Portal."""

    migration = Path(__file__).parents[2] / "migrations/004_f1_10_portal_access.up.sql"
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute(migration.read_text(encoding="utf-8"))
        conn.execute("GRANT SELECT ON f103_portal_client_access TO dz23_f102_app")
        conn.execute(
            """
            INSERT INTO f102_memberships (tenant_id, user_id, display_name, role)
            VALUES (%s, 'portal-without-access', 'Portal sem vínculo', 'leitor_cliente')
            """,
            (TENANT_A,),
        )
        conn.execute(
            """
            UPDATE f102_cases
            SET client_id = CASE
                WHEN tenant_id = %s THEN 'cliente-a'
                ELSE 'cliente-b'
            END
            """,
            (TENANT_A,),
        )
        conn.execute(
            """
            INSERT INTO f102_cases
                (id, tenant_id, title, process_number, status, priority, client_id)
            VALUES (%s, %s, 'Caso de outro cliente', NULL, 'active', 'low', 'cliente-b')
            """,
            (uuid4(), TENANT_A),
        )
        conn.execute(
            """
            INSERT INTO f103_portal_client_access
                (tenant_id, user_id, client_id, client_name)
            VALUES (%s, 'reader-a', 'cliente-a', 'Cliente A'),
                   (%s, 'user-b', 'cliente-b', 'Cliente B')
            """,
            (TENANT_A, TENANT_B),
        )
    yield
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS f103_portal_client_access CASCADE")


def test_portal_summary_is_derived_from_authenticated_client_scope(
    f103_portal_database: None,
):
    response = _client().get(
        "/api/v1/portal/resumo",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )

    assert response.status_code == 200
    body = response.json()
    assert body == {"context": {"display_name": "Cliente A"}, "counts": {"processes": 1}}
    assert "tenant_id" not in body


def test_portal_process_list_contains_only_cases_of_authenticated_client(
    f103_portal_database: None,
):
    response = _client().get(
        "/api/v1/portal/processos",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 1
    assert [item["title"] for item in body["items"]] == ["Caso A"]
    assert all("tenant_id" not in item and "client_id" not in item for item in body["items"])


def test_portal_cannot_cross_tenant_by_forging_tenant_claim(f103_portal_database: None):
    response = _client().get(
        "/api/v1/portal/processos",
        headers=_headers(subject="reader-a", tenant_id=TENANT_B, scope="portal:read"),
    )

    assert response.status_code == 200
    assert [item["title"] for item in response.json()["items"]] == ["Caso A"]


def test_portal_requires_an_active_client_link(f103_portal_database: None):
    response = _client().get(
        "/api/v1/portal/resumo",
        headers=_headers(
            subject="portal-without-access",
            tenant_id=TENANT_A,
            scope="portal:read",
        ),
    )

    assert response.status_code == 403
    assert response.json()["code"] == "request_rejected"


def test_portal_role_cannot_use_general_cases_or_mcp_read_scope(
    f103_portal_database: None,
):
    headers = _headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read")

    cases = _client().get("/api/v1/casos", headers=headers)
    assert cases.status_code == 403
    assert cases.json()["code"] == "insufficient_permission"

    tools = _client().get("/api/v1/mcp/ferramentas", headers=headers)
    assert tools.status_code == 200
    assert tools.json() == []
