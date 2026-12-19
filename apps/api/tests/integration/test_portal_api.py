"""Integração F1-11 do Portal contra PostgreSQL real, sem mocks de RLS."""

from __future__ import annotations

from pathlib import Path
from uuid import UUID, uuid4

import psycopg
import pytest
from test_cases_api import (  # noqa: F401 - fixture e helpers compartilhados
    TENANT_A,
    TENANT_B,
    _admin_url,
    _client,
    _headers,
    f102_database,
)

pytestmark = pytest.mark.integration

CLIENT_A = uuid4()
CLIENT_B = uuid4()


@pytest.fixture(scope="module")
def f103_portal_database(f102_database: None) -> None:  # noqa: F811
    access = Path(__file__).parents[2] / "migrations/004_f1_10_portal_access.up.sql"
    canonical = (
        Path(__file__).parents[2] / "migrations/005_f1_11_canonical_clients_portal_lifecycle.up.sql"
    )
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute(access.read_text(encoding="utf-8"))
        conn.execute(canonical.read_text(encoding="utf-8"))
        conn.execute("GRANT SELECT ON f103_portal_client_access TO dz23_f102_app")
        conn.execute(
            "GRANT SELECT, INSERT, UPDATE ON f103_clients, f104_portal_client_grants "
            "TO dz23_f102_app"
        )
        conn.execute("GRANT SELECT, INSERT ON f104_portal_access_events TO dz23_f102_app")
        conn.execute(
            """
            INSERT INTO f102_memberships (tenant_id, user_id, display_name, role)
            VALUES (%s, 'portal-without-access', 'Portal sem vínculo', 'leitor_cliente'),
                   (%s, 'admin-a', 'Administrador A', 'admin_empresa'),
                   (%s, 'client-a-2', 'Cliente A 2', 'leitor_cliente')
            """,
            (TENANT_A, TENANT_A, TENANT_A),
        )
        conn.execute(
            """
            UPDATE f102_cases
            SET client_id = CASE WHEN tenant_id = %s THEN 'cliente-a' ELSE 'cliente-b' END
            """,
            (TENANT_A,),
        )
        conn.execute(
            """
            INSERT INTO f102_cases
                (id, tenant_id, title, process_number, status, priority, client_id)
            VALUES (%s, %s, 'Caso de outro cliente', NULL, 'active', 'low', 'cliente-b'),
                   (%s, %s, 'Caso sem cliente canônico', NULL, 'active', 'low', 'cliente-legado')
            """,
            (uuid4(), TENANT_A, uuid4(), TENANT_A),
        )
        conn.execute(
            """
            INSERT INTO f103_clients (id, tenant_id, display_name, legacy_client_id)
            VALUES (%s, %s, 'Cliente A', 'cliente-a'),
                   (%s, %s, 'Cliente B', 'cliente-b')
            """,
            (CLIENT_A, TENANT_A, CLIENT_B, TENANT_B),
        )
        conn.execute(
            """
            INSERT INTO f104_portal_client_grants (id, tenant_id, client_id, user_id)
            VALUES (%s, %s, %s, 'reader-a'), (%s, %s, %s, 'user-b')
            """,
            (uuid4(), TENANT_A, CLIENT_A, uuid4(), TENANT_B, CLIENT_B),
        )
        conn.execute(
            """
            UPDATE f102_cases
            SET client_uuid = %s, portal_publication_status = 'published',
                portal_published_at = now(), portal_published_by = 'admin-a'
            WHERE tenant_id = %s AND title = 'Caso A'
            """,
            (CLIENT_A, TENANT_A),
        )
    yield
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        for table in (
            "f104_portal_access_events",
            "f104_portal_client_grants",
            "f103_clients",
            "f103_portal_client_access",
        ):
            conn.execute(f"DROP TABLE IF EXISTS {table} CASCADE")


def test_portal_summary_uses_canonical_active_grant(f103_portal_database: None):
    response = _client().get(
        "/api/v1/portal/resumo",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert response.status_code == 200
    assert response.json() == {"context": {"display_name": "Cliente A"}, "counts": {"processes": 1}}


def test_portal_only_returns_published_cases_of_active_canonical_grant(
    f103_portal_database: None,
):
    response = _client().get(
        "/api/v1/portal/processos",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert response.status_code == 200
    assert [item["title"] for item in response.json()["items"]] == ["Caso A"]
    assert all(
        "tenant_id" not in item and "client_id" not in item for item in response.json()["items"]
    )


def test_canonical_client_rls_is_tenant_and_role_scoped(f103_portal_database: None):
    from test_cases_api import _runtime_url

    with psycopg.connect(_runtime_url()) as conn:
        with conn.transaction():
            conn.execute("SELECT set_config('app.user_id', 'reader-a', true)")
            conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
            conn.execute("SELECT set_config('app.role', 'leitor_cliente', true)")
            assert conn.execute("SELECT id FROM f103_clients ORDER BY id").fetchall() == [
                (CLIENT_A,)
            ]
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                conn.execute(
                    """
                    INSERT INTO f103_clients (id, tenant_id, display_name)
                    VALUES (%s, %s, 'não autorizado')
                    """,
                    (uuid4(), TENANT_A),
                )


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
        headers=_headers(subject="portal-without-access", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert response.status_code == 403


def test_portal_reader_cannot_use_general_cases_or_management(f103_portal_database: None):
    headers = _headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read")
    assert _client().get("/api/v1/casos", headers=headers).status_code == 403
    assert (
        _client()
        .post("/api/v1/portal/clientes", headers=headers, json={"display_name": "Não autorizado"})
        .status_code
        == 403
    )


def test_admin_can_give_same_user_a_second_client_and_publish_case(f103_portal_database: None):
    headers = _headers(subject="admin-a", tenant_id=TENANT_A, scope="portal:manage casos:write")
    created = _client().post(
        "/api/v1/portal/clientes",
        headers=headers,
        json={"display_name": "Cliente A 2", "legacy_client_id": "cliente-a-2"},
    )
    assert created.status_code == 201
    client_id = UUID(created.json()["id"])
    assert (
        _client()
        .post(
            f"/api/v1/portal/clientes/{client_id}/acessos",
            headers=headers,
            json={"user_id": "reader-a"},
        )
        .status_code
        == 201
    )
    duplicate = _client().post(
        f"/api/v1/portal/clientes/{client_id}/acessos",
        headers=headers,
        json={"user_id": "reader-a"},
    )
    assert duplicate.status_code == 409
    with psycopg.connect(_admin_url()) as conn:
        case_id = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s AND title = 'Caso de outro cliente'",
            (TENANT_A,),
        ).fetchone()[0]
    linked = _client().post(
        f"/api/v1/portal/clientes/{client_id}/processos/{case_id}/vincular", headers=headers
    )
    assert linked.status_code == 200
    assert linked.json()["legacy_client_id"] == "cliente-b"
    published = _client().post(
        f"/api/v1/casos/{case_id}/portal-publicacao",
        headers=headers,
        json={"status": "published"},
    )
    assert published.status_code == 200
    listed = _client().get(
        "/api/v1/portal/processos",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert listed.status_code == 200
    assert listed.json()["total"] == 2


def test_portal_processes_pagination_is_stable_and_tenant_scoped(f103_portal_database: None):
    headers = _headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read")
    baseline = _client().get("/api/v1/portal/processos", headers=headers)
    assert baseline.status_code == 200
    baseline_total = baseline.json()["total"]
    case_id = uuid4()

    with psycopg.connect(_admin_url()) as conn:
        conn.execute(
            """
            INSERT INTO f102_cases
                (id, tenant_id, title, status, priority, client_uuid,
                 portal_publication_status, portal_published_at, portal_published_by)
            VALUES (%s, %s, 'Caso A página 2', 'active', 'low', %s, 'published', now(), 'admin-a')
            """,
            (case_id, TENANT_A, CLIENT_A),
        )

    try:
        first = _client().get("/api/v1/portal/processos?limit=1&offset=0", headers=headers)
        second = _client().get("/api/v1/portal/processos?limit=1&offset=1", headers=headers)
        repeated_first = _client().get("/api/v1/portal/processos?limit=1&offset=0", headers=headers)

        assert first.status_code == second.status_code == repeated_first.status_code == 200
        assert first.json()["total"] == second.json()["total"] == baseline_total + 1
        assert len(first.json()["items"]) == len(second.json()["items"]) == 1
        assert first.json()["items"] == repeated_first.json()["items"]
        assert first.json()["items"][0]["id"] != second.json()["items"][0]["id"]
        assert all(
            "tenant_id" not in item and "client_id" not in item for item in first.json()["items"]
        )
    finally:
        with psycopg.connect(_admin_url()) as conn:
            conn.execute(
                "DELETE FROM f102_cases WHERE id = %s AND tenant_id = %s",
                (case_id, TENANT_A),
            )


@pytest.mark.parametrize(
    "query",
    ["limit=0", "limit=101", "offset=-1", "offset=100001", "limit=1.5"],
)
def test_portal_processes_rejects_invalid_pagination(query: str, f103_portal_database: None):
    response = _client().get(
        f"/api/v1/portal/processos?{query}",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert response.status_code == 400
    body = response.json()
    assert body["code"] == "malformed_request"
    assert "Traceback" not in response.text


def test_portal_processes_requires_authentication(f103_portal_database: None):
    response = _client().get("/api/v1/portal/processos")
    assert response.status_code == 401
    assert response.headers["content-type"].startswith("application/problem+json")
    assert "Traceback" not in response.text

    wrong_role = _client().get(
        "/api/v1/portal/processos",
        headers=_headers(subject="admin-a", tenant_id=TENANT_A, scope="casos:read"),
    )
    assert wrong_role.status_code == 403


def test_management_rejects_wrong_role_and_cross_tenant_client(f103_portal_database: None):
    headers = _headers(subject="admin-a", tenant_id=TENANT_A, scope="portal:manage")
    wrong_role = _client().post(
        f"/api/v1/portal/clientes/{CLIENT_A}/acessos",
        headers=headers,
        json={"user_id": "user-a"},
    )
    assert wrong_role.status_code == 422
    cross_tenant = _client().post(
        f"/api/v1/portal/clientes/{CLIENT_B}/acessos",
        headers=headers,
        json={"user_id": "reader-a"},
    )
    assert cross_tenant.status_code == 404


def test_publication_requires_canonical_client_and_portal_cannot_publish(
    f103_portal_database: None,
):
    with psycopg.connect(_admin_url()) as conn:
        case_id = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s "
            "AND title = 'Caso sem cliente canônico'",
            (TENANT_A,),
        ).fetchone()[0]
    no_canonical = _client().post(
        f"/api/v1/casos/{case_id}/portal-publicacao",
        headers=_headers(subject="admin-a", tenant_id=TENANT_A, scope="casos:write"),
        json={"status": "published"},
    )
    assert no_canonical.status_code == 422
    reader = _client().post(
        f"/api/v1/casos/{case_id}/portal-publicacao",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
        json={"status": "published"},
    )
    assert reader.status_code == 403


def test_revoking_access_removes_portal_and_is_audited(f103_portal_database: None):
    revoked = _client().post(
        f"/api/v1/portal/clientes/{CLIENT_A}/acessos/reader-a/revogar",
        headers=_headers(subject="admin-a", tenant_id=TENANT_A, scope="portal:manage"),
    )
    assert revoked.status_code == 204
    with psycopg.connect(_admin_url()) as conn:
        second_client = conn.execute(
            "SELECT id FROM f103_clients WHERE tenant_id = %s AND legacy_client_id = 'cliente-a-2'",
            (TENANT_A,),
        ).fetchone()[0]
    revoked_client = _client().post(
        f"/api/v1/portal/clientes/{second_client}/revogar",
        headers=_headers(subject="admin-a", tenant_id=TENANT_A, scope="portal:manage"),
    )
    assert revoked_client.status_code == 200
    portal = _client().get(
        "/api/v1/portal/resumo",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="portal:read"),
    )
    assert portal.status_code == 403
    with psycopg.connect(_admin_url()) as conn:
        assert (
            conn.execute(
                """
            SELECT count(*) FROM f104_portal_access_events
            WHERE tenant_id = %s AND client_id = %s AND action = 'portal_access.revoked'
            """,
                (TENANT_A, CLIENT_A),
            ).fetchone()[0]
            == 1
        )


def test_legacy_client_id_is_preserved_and_not_promoted_implicitly(f103_portal_database: None):
    with psycopg.connect(_admin_url()) as conn:
        row = conn.execute(
            """
            SELECT client_id, client_uuid, portal_publication_status
            FROM f102_cases WHERE tenant_id = %s AND title = 'Caso sem cliente canônico'
            """,
            (TENANT_A,),
        ).fetchone()
    assert row == ("cliente-legado", None, "not_published")
