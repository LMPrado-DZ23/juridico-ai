from __future__ import annotations

import os
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import UUID, uuid4

import jwt
import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg.conninfo import make_conninfo
from psycopg.sql import SQL, Identifier, Literal

pytestmark = pytest.mark.integration

APP_ROLE = "dz23_f102_app"
APP_PASSWORD = "dz23-f102-test-only-password"
TENANT_A = uuid4()
TENANT_B = uuid4()


def _admin_url() -> str:
    value = os.getenv("DZ23_TEST_ADMIN_DATABASE_URL") or os.getenv("DZ23_TEST_DATABASE_URL")
    if not value:
        pytest.skip("DZ23_TEST_DATABASE_URL não configurada; suíte PostgreSQL não é unitária")
    return value


def _runtime_url() -> str:
    return make_conninfo(_admin_url(), user=APP_ROLE, password=APP_PASSWORD)


@pytest.fixture(scope="module", autouse=True)
def f102_database() -> None:
    migration = Path(__file__).parents[2] / "migrations/001_f1_02_tenants_memberships_cases.up.sql"
    audit_migration = Path(__file__).parents[2] / "migrations/002_f1_04_case_fields_audit.up.sql"
    mcp_migration = Path(__file__).parents[2] / "migrations/003_f1_05_mcp_operations.up.sql"
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        if conn.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)).fetchone():
            conn.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(APP_ROLE)))
            conn.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(APP_ROLE)))
        conn.execute(
            SQL("CREATE ROLE {} LOGIN PASSWORD {} NOSUPERUSER NOBYPASSRLS").format(
                Identifier(APP_ROLE), Literal(APP_PASSWORD)
            )
        )
        conn.execute("DROP TABLE IF EXISTS f017_case_confirmed_deadlines CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_cases CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_memberships CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_tenants CASCADE")
        conn.execute(migration.read_text(encoding="utf-8"))
        conn.execute(audit_migration.read_text(encoding="utf-8"))
        conn.execute(mcp_migration.read_text(encoding="utf-8"))
        conn.execute(
            (
                Path(__file__).parents[2] / "migrations/017_case_confirmed_deadlines.up.sql"
            ).read_text(encoding="utf-8")
        )
        conn.execute("GRANT USAGE ON SCHEMA public TO dz23_f102_app")
        conn.execute(
            "GRANT SELECT, INSERT, UPDATE ON "
            "f102_tenants, f102_memberships, f102_cases TO dz23_f102_app"
        )
        conn.execute("GRANT SELECT, INSERT ON f102_case_audit_events TO dz23_f102_app")
        conn.execute("GRANT SELECT, INSERT ON f102_mcp_operation_results TO dz23_f102_app")
        conn.execute(
            "GRANT SELECT, INSERT, UPDATE ON f017_case_confirmed_deadlines TO dz23_f102_app"
        )
        conn.execute(
            "INSERT INTO f102_tenants (id, name) VALUES (%s, %s), (%s, %s)",
            (TENANT_A, "Tenant A", TENANT_B, "Tenant B"),
        )
        conn.execute(
            """
            INSERT INTO f102_memberships (tenant_id, user_id, display_name, role)
            VALUES (%s, 'user-a', 'Usuário A', 'advogado'),
                   (%s, 'user-b', 'Usuário B', 'advogado'),
                   (%s, 'reader-a', 'Leitor A', 'leitor_cliente'),
                   (%s, 'reconcile-admin-a', 'Administrador de Upload A', 'admin_empresa'),
                   (%s, 'user-multi', 'Usuário Multi', 'advogado'),
                   (%s, 'user-multi', 'Usuário Multi', 'leitor_cliente')
            """,
            (TENANT_A, TENANT_B, TENANT_A, TENANT_A, TENANT_A, TENANT_B),
        )
        conn.execute(
            """
            INSERT INTO f102_cases (id, tenant_id, title, process_number, status, priority)
            VALUES (%s, %s, 'Caso A', '0000001-00.2026.8.00.0001', 'active', 'high'),
                   (%s, %s, 'Caso B', '0000002-00.2026.8.00.0001', 'active', 'low')
            """,
            (uuid4(), TENANT_A, uuid4(), TENANT_B),
        )
    os.environ["DZ23_DATABASE_URL"] = _runtime_url()
    from dz23_api.config import get_settings

    get_settings.cache_clear()
    yield
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS f017_case_confirmed_deadlines CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_cases CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_case_audit_events CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_mcp_operation_results CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_memberships CASCADE")
        conn.execute("DROP TABLE IF EXISTS f102_tenants CASCADE")
        if conn.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)).fetchone():
            conn.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(APP_ROLE)))
            conn.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(APP_ROLE)))


def _client() -> TestClient:
    from dz23_api.main import create_app

    return TestClient(create_app())


def _token(
    *, subject: str, tenant_id: UUID | None, scope: str | None = "casos:read casos:write"
) -> str:
    from dz23_api.config import get_settings

    settings = get_settings()
    now = datetime.now(UTC)
    claims = {
        "sub": subject,
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "iat": now,
        "exp": now + timedelta(minutes=5),
    }
    if scope is not None:
        claims["scope"] = scope
    if tenant_id is not None:
        claims["tenant_id"] = str(tenant_id)
    return jwt.encode(
        claims,
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


def _headers(*, subject: str, tenant_id: UUID | None, scope: str = "casos:read casos:write"):
    return {"Authorization": f"Bearer {_token(subject=subject, tenant_id=tenant_id, scope=scope)}"}


def test_confirmed_deadline_filter_is_inclusive_scoped_and_revocable():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
        case_b = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_B,)
        ).fetchone()[0]
    client = _client()
    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    deadline_id = str(uuid4())
    body = {"id": deadline_id, "due_date": "2027-03-15", "confirmed": True}
    path = f"/api/v1/casos/{case_a}/prazos-confirmados"
    assert client.post(path, headers=headers, json=body).status_code == 200
    assert client.post(path, headers=headers, json=body).status_code == 200
    repeated = client.post(path, headers=headers, json={**body, "id": str(uuid4())})
    assert repeated.status_code == 200
    assert repeated.json()["id"] != deadline_id  # Atos distintos podem vencer no mesmo dia.
    other = _headers(subject="user-multi", tenant_id=TENANT_A)
    assert client.post(path, headers=other, json=body).status_code == 409
    assert client.delete(f"{path}/{repeated.json()['id']}", headers=headers).status_code == 200
    later = client.post(
        path, headers=headers, json={**body, "id": str(uuid4()), "due_date": "2027-04-15"}
    )
    assert later.status_code == 200
    between = client.get(
        "/api/v1/casos",
        headers=headers,
        params={"prazo_confirmado_de": "2027-03-20", "prazo_confirmado_ate": "2027-04-10"},
    )
    assert between.status_code == 200
    assert between.json()["total"] == 0
    result = client.get(
        "/api/v1/casos",
        headers=headers,
        params={"prazo_confirmado_de": "2027-03-15", "prazo_confirmado_ate": "2027-03-15"},
    )
    assert result.status_code == 200
    assert [item["id"] for item in result.json()["items"]] == [str(case_a)]
    assert (
        client.post(
            f"/api/v1/casos/{case_b}/prazos-confirmados",
            headers=headers,
            json={**body, "id": str(uuid4())},
        ).status_code
        == 404
    )
    assert client.delete(f"{path}/{deadline_id}", headers=headers).status_code == 200
    assert client.delete(f"{path}/{deadline_id}", headers=headers).status_code == 200
    assert (
        client.get(
            "/api/v1/casos",
            headers=headers,
            params={"prazo_confirmado_de": "2027-03-15", "prazo_confirmado_ate": "2027-03-15"},
        ).json()["total"]
        == 0
    )
    assert client.delete(f"{path}/{later.json()['id']}", headers=headers).status_code == 200


def test_deadline_filter_lists_only_own_case_when_both_tenants_have_matching_deadlines():
    with psycopg.connect(_admin_url()) as conn:
        cases = [
            conn.execute("SELECT id FROM f102_cases WHERE tenant_id = %s", (tenant,)).fetchone()[0]
            for tenant in (TENANT_A, TENANT_B)
        ]
    client = _client()
    contexts = [
        (cases[0], _headers(subject="user-a", tenant_id=TENANT_A)),
        (cases[1], _headers(subject="user-b", tenant_id=TENANT_B)),
    ]
    created = []
    try:
        for case_id, headers in contexts:
            path = f"/api/v1/casos/{case_id}/prazos-confirmados"
            deadline_id = str(uuid4())
            response = client.post(
                path,
                headers=headers,
                json={"id": deadline_id, "due_date": "2097-06-15", "confirmed": True},
            )
            assert response.status_code == 200
            created.append((path, deadline_id, headers))

        for index, (case_id, headers) in enumerate(contexts):
            response = client.get(
                "/api/v1/casos",
                headers=headers,
                params={"prazo_confirmado_de": "2097-06-15", "prazo_confirmado_ate": "2097-06-15"},
            )
            assert response.status_code == 200
            assert response.json()["total"] == 1
            assert [item["id"] for item in response.json()["items"]] == [str(case_id)]
            assert str(cases[1 - index]) not in {item["id"] for item in response.json()["items"]}
    finally:
        for path, deadline_id, headers in created:
            assert client.delete(f"{path}/{deadline_id}", headers=headers).status_code == 200


def test_deadline_filter_open_bounds_and_same_confirmation():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    client = _client()
    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    path = f"/api/v1/casos/{case_a}/prazos-confirmados"
    ids = []
    try:
        for due in ("2098-01-01", "2098-01-31"):
            deadline_id = str(uuid4())
            response = client.post(
                path, headers=headers, json={"id": deadline_id, "due_date": due, "confirmed": True}
            )
            assert response.status_code == 200
            ids.append(deadline_id)

        def matches(**bounds):
            response = client.get("/api/v1/casos", headers=headers, params=bounds)
            assert response.status_code == 200
            return {item["id"] for item in response.json()["items"]}

        assert str(case_a) in matches(prazo_confirmado_de="2098-01-31")
        assert str(case_a) in matches(prazo_confirmado_ate="2098-01-01")
        # Dois prazos fora do intervalo não podem satisfazer um limite cada.
        assert str(case_a) not in matches(
            prazo_confirmado_de="2098-01-02", prazo_confirmado_ate="2098-01-30"
        )
        assert str(case_a) in matches(
            prazo_confirmado_de="2098-01-01", prazo_confirmado_ate="2098-01-31"
        )
    finally:
        for deadline_id in ids:
            assert client.delete(f"{path}/{deadline_id}", headers=headers).status_code == 200


def test_deadline_requires_explicit_confirmation_and_valid_dates():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    client = _client()
    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    path = f"/api/v1/casos/{case_a}/prazos-confirmados"
    body = {"id": str(uuid4()), "due_date": "2027-02-30", "confirmed": True}
    assert client.post(path, headers=headers, json=body).status_code == 400
    assert (
        client.post(
            path, headers=headers, json={**body, "due_date": "2027-02-28", "confirmed": False}
        ).status_code
        == 400
    )
    admin = _headers(subject="reconcile-admin-a", tenant_id=TENANT_A)
    assert (
        client.post(path, headers=admin, json={**body, "due_date": "2027-02-28"}).status_code == 403
    )
    for params in (
        {"prazo_confirmado_de": "2027-02-30"},
        {"prazo_confirmado_de": "2027-03-16", "prazo_confirmado_ate": "2027-03-15"},
    ):
        assert client.get("/api/v1/casos", headers=headers, params=params).status_code == 400


def test_confirmed_deadlines_pagination_and_concurrent_retry():
    ids = [uuid4() for _ in range(101)]
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
        with conn.cursor() as cursor:
            cursor.executemany(
                "INSERT INTO f017_case_confirmed_deadlines "
                "(id, tenant_id, case_id, due_date, confirmed_by) VALUES (%s, %s, %s, %s, %s)",
                [(i, TENANT_A, case_a, "2035-01-01", "user-a") for i in ids],
            )
    client = _client()
    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    path = f"/api/v1/casos/{case_a}/prazos-confirmados"
    try:
        first = client.get(path, headers=headers).json()
        last = client.get(path, headers=headers, params={"offset": 100}).json()
        assert first["total"] == 101 and len(first["items"]) == 100
        assert last["total"] == 101 and len(last["items"]) == 1
        assert client.delete(f"{path}/{last['items'][0]['id']}", headers=headers).status_code == 200
        empty = client.get(path, headers=headers, params={"offset": 100}).json()
        assert empty["total"] == 100 and empty["items"] == []
        body = {"id": str(uuid4()), "due_date": "2036-01-01", "confirmed": True}
        with ThreadPoolExecutor(max_workers=2) as pool:
            responses = list(
                pool.map(lambda _: client.post(path, headers=headers, json=body), range(2))
            )
        assert [response.status_code for response in responses] == [200, 200]
        assert responses[0].json()["id"] == responses[1].json()["id"]
        assert client.delete(f"{path}/{body['id']}", headers=headers).status_code == 200
    finally:
        with psycopg.connect(_admin_url()) as conn:
            conn.execute("DELETE FROM f017_case_confirmed_deadlines WHERE id = ANY(%s)", (ids,))


def test_case_search_returns_only_authorized_tenant_and_minimal_fields():
    response = _client().post(
        "/api/v1/casos/busca",
        headers=_headers(subject="user-a", tenant_id=TENANT_A),
        json={"term": "caso", "limit": 8},
    )
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert [item["title"] for item in response.json()["items"]] == ["Caso A"]
    assert set(response.json()["items"][0]) == {"id", "title", "process_number"}


def test_case_search_requires_permission_and_matching_company():
    client = _client()
    body = {"term": "Caso"}
    assert client.post("/api/v1/casos/busca", json=body).status_code == 401
    reader = _headers(subject="reader-a", tenant_id=TENANT_A, scope="casos:read")
    assert client.post("/api/v1/casos/busca", headers=reader, json=body).status_code == 403
    wrong_company = {
        **_headers(subject="user-a", tenant_id=TENANT_A),
        "X-Expected-Company-Id": str(TENANT_B),
    }
    assert client.post("/api/v1/casos/busca", headers=wrong_company, json=body).status_code == 409


def test_case_search_validates_limits_and_treats_wildcards_as_text():
    client = _client()
    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    for body in (
        {"term": "  "},
        {"term": "ab"},
        {"term": "abc\x00def"},
        {"term": "x" * 121},
        {"term": "Caso", "limit": 101},
        {"term": "Caso", "limit": 0},
        {"term": "Caso", "tenant_id": str(TENANT_B)},
    ):
        assert client.post("/api/v1/casos/busca", headers=headers, json=body).status_code == 400
    response = client.post("/api/v1/casos/busca", headers=headers, json={"term": "%%%"})
    assert response.status_code == 200
    assert response.json() == {"items": [], "total": 0}


def test_api_lists_only_the_membership_tenant_and_hides_tenant_id():
    response = _client().get(
        "/api/v1/casos", headers=_headers(subject="user-a", tenant_id=TENANT_A)
    )
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 1
    assert [item["title"] for item in body["items"]] == ["Caso A"]
    assert all("tenant_id" not in item for item in body["items"])


def test_expected_company_is_a_precondition_not_a_tenant_selector():
    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    client = _client()
    matching = client.get(
        "/api/v1/casos", headers={**headers, "X-Expected-Company-Id": str(TENANT_A)}
    )
    assert matching.status_code == 200
    assert [item["title"] for item in matching.json()["items"]] == ["Caso A"]

    changed = client.get(
        "/api/v1/casos", headers={**headers, "X-Expected-Company-Id": str(TENANT_B)}
    )
    assert changed.status_code == 409
    assert changed.json()["code"] == "tenant_context_changed"

    malformed = client.get("/api/v1/casos", headers={**headers, "X-Expected-Company-Id": "invalid"})
    assert malformed.status_code == 400
    assert malformed.json()["code"] == "invalid_company_precondition"


def test_expected_company_does_not_resolve_ambiguous_membership():
    headers = _headers(subject="user-multi", tenant_id=None)
    response = _client().get(
        "/api/v1/casos", headers={**headers, "X-Expected-Company-Id": str(TENANT_A)}
    )
    assert response.status_code == 409
    assert response.json()["code"] == "tenant_selection_required"


def test_changed_company_precondition_does_not_write_a_case():
    response = _client().post(
        "/api/v1/casos",
        headers={
            **_headers(subject="user-a", tenant_id=TENANT_A),
            "X-Expected-Company-Id": str(TENANT_B),
        },
        json={"title": "Caso não gravado por contexto alterado"},
    )
    assert response.status_code == 409
    assert response.json()["code"] == "tenant_context_changed"
    with psycopg.connect(_admin_url()) as conn:
        assert conn.execute(
            "SELECT count(*) FROM f102_cases WHERE title = %s",
            ("Caso não gravado por contexto alterado",),
        ).fetchone() == (0,)


def test_api_returns_404_for_a_case_owned_by_another_tenant():
    with psycopg.connect(_admin_url()) as conn:
        case_b = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_B,)
        ).fetchone()[0]
    response = _client().get(
        f"/api/v1/casos/{case_b}", headers=_headers(subject="user-a", tenant_id=TENANT_A)
    )
    assert response.status_code == 404
    assert response.headers["content-type"].startswith("application/problem+json")


def test_api_ignores_a_forged_tenant_claim_when_identity_has_one_membership():
    response = _client().get(
        "/api/v1/casos", headers=_headers(subject="user-a", tenant_id=TENANT_B)
    )
    assert response.status_code == 200
    assert [item["title"] for item in response.json()["items"]] == ["Caso A"]


def test_api_derives_the_only_tenant_from_membership_without_a_tenant_claim():
    response = _client().get("/api/v1/casos", headers=_headers(subject="user-a", tenant_id=None))
    assert response.status_code == 200
    assert [item["title"] for item in response.json()["items"]] == ["Caso A"]


def test_multiple_memberships_require_a_server_issued_active_tenant_selection():
    response = _client().get(
        "/api/v1/casos", headers=_headers(subject="user-multi", tenant_id=None)
    )
    assert response.status_code == 409
    assert response.json()["code"] == "tenant_selection_required"

    response = _client().get(
        "/api/v1/casos", headers=_headers(subject="user-multi", tenant_id=TENANT_A)
    )
    assert response.status_code == 200
    assert [item["title"] for item in response.json()["items"]] == ["Caso A"]


def test_api_creates_case_in_the_membership_tenant_and_forbids_forged_tenant_field():
    response = _client().post(
        "/api/v1/casos",
        headers=_headers(subject="user-a", tenant_id=TENANT_A),
        json={"title": "Caso criado", "tenant_id": str(TENANT_B)},
    )
    assert response.status_code == 400
    assert response.json()["code"] == "malformed_request"

    response = _client().post(
        "/api/v1/casos",
        headers=_headers(subject="user-a", tenant_id=TENANT_A),
        json={"title": "Caso criado", "responsible_user_id": "user-a", "value": 1250},
    )
    assert response.status_code == 201
    created = response.json()
    assert created["title"] == "Caso criado"
    with psycopg.connect(_admin_url()) as conn:
        assert conn.execute(
            "SELECT tenant_id FROM f102_cases WHERE id = %s", (created["id"],)
        ).fetchone() == (TENANT_A,)
        assert conn.execute(
            "SELECT action, actor_user_id FROM f102_case_audit_events WHERE case_id = %s",
            (created["id"],),
        ).fetchone() == ("case.created", "user-a")


def test_membership_role_authorizes_when_oidc_token_has_no_optional_scope_claim():
    response = _client().post(
        "/api/v1/casos",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope=None),
        json={"title": "Caso sem claim de escopo"},
    )
    assert response.status_code == 201


def test_explicitly_empty_scope_claim_does_not_grant_role_permissions():
    response = _client().post(
        "/api/v1/casos",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope=""),
        json={"title": "Caso sem escopo"},
    )
    assert response.status_code == 403


def test_reader_role_cannot_create_even_with_a_write_claim():
    response = _client().post(
        "/api/v1/casos",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A),
        json={"title": "Tentativa"},
    )
    assert response.status_code == 403
    assert response.json()["code"] == "insufficient_permission"


def test_write_endpoints_update_archive_and_reactivate_only_inside_active_tenant():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
        case_b = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_B,)
        ).fetchone()[0]

    headers = _headers(subject="user-a", tenant_id=TENANT_A)
    response = _client().patch(
        f"/api/v1/casos/{case_a}", headers=headers, json={"title": "Caso A atualizado"}
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Caso A atualizado"

    response = _client().patch(
        f"/api/v1/casos/{case_b}", headers=headers, json={"title": "Não pode"}
    )
    assert response.status_code == 404

    response = _client().post(f"/api/v1/casos/{case_a}/arquivar", headers=headers)
    assert response.status_code == 204
    assert _client().get(f"/api/v1/casos/{case_a}", headers=headers).status_code == 404

    response = _client().post(f"/api/v1/casos/{case_a}/reativar", headers=headers)
    assert response.status_code == 200
    assert response.json()["status"] == "active"
    with psycopg.connect(_admin_url()) as conn:
        assert conn.execute(
            "SELECT action FROM f102_case_audit_events WHERE case_id = %s ORDER BY created_at, id",
            (case_a,),
        ).fetchall()[-3:] == [
            ("case.updated",),
            ("case.archived",),
            ("case.reactivated",),
        ]


def test_reader_role_cannot_mutate_cases():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    headers = _headers(subject="reader-a", tenant_id=TENANT_A)
    response = _client().patch(
        f"/api/v1/casos/{case_a}", headers=headers, json={"title": "Tentativa"}
    )
    assert response.status_code == 403
    assert response.json()["code"] == "insufficient_permission"


def test_reader_role_cannot_read_the_general_case_portfolio():
    response = _client().get(
        "/api/v1/casos",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="casos:read"),
    )
    assert response.status_code == 403
    assert response.json()["code"] == "insufficient_permission"


def test_patch_cannot_fake_archive_transition():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    response = _client().patch(
        f"/api/v1/casos/{case_a}",
        headers=_headers(subject="user-a", tenant_id=TENANT_A),
        json={"status": "archived"},
    )
    assert response.status_code == 422


def test_database_role_cannot_cross_tenant_when_querying_directly():
    with psycopg.connect(_runtime_url()) as conn:
        with conn.transaction():
            conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
            conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
            rows = conn.execute("SELECT tenant_id FROM f102_cases ORDER BY title").fetchall()
            assert rows
            assert {row[0] for row in rows} == {TENANT_A}
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                conn.execute(
                    "INSERT INTO f102_cases (id, tenant_id, title) VALUES (%s, %s, %s)",
                    (uuid4(), TENANT_B, "Forjado"),
                )


def test_mcp_registry_requires_membership_and_role_before_exposing_tools():
    response = _client().get(
        "/api/v1/mcp/ferramentas",
        headers=_headers(
            subject="user-a",
            tenant_id=TENANT_A,
            scope="mcp:read casos:read casos:write",
        ),
    )
    assert response.status_code == 200
    assert [item["name"] for item in response.json()] == [
        "consultar_processo",
        "atualizar_processo",
    ]

    response = _client().get(
        "/api/v1/mcp/ferramentas",
        headers=_headers(subject="not-a-member", tenant_id=TENANT_A),
    )
    assert response.status_code == 403
    assert response.json()["code"] == "tenant_membership_required"


def test_mcp_overview_is_real_and_tenant_scoped():
    response = _client().get(
        "/api/v1/mcp/overview",
        headers=_headers(
            subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:read casos:write"
        ),
    )
    assert response.status_code == 200
    body = response.json()
    assert body["configured"] is True
    assert body["tested"] is True
    assert body["tenantSource"] == "IDENTIDADE_AUTENTICADA"
    assert body["lastTestAt"].endswith("Z")
    assert body["baseUrl"].endswith("/api/v1/mcp")
    assert {tool["name"] for tool in body["tools"]} == {
        "consultar_processo",
        "atualizar_processo",
    }
    assert all(tool["tenantScoped"] is True for tool in body["tools"])
    assert all("tenant_id" not in tool for tool in body["tools"])


def test_mcp_registry_requires_explicit_mcp_read_scope_and_role():
    no_claim = _client().get(
        "/api/v1/mcp/overview",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="casos:read casos:write"),
    )
    assert no_claim.status_code == 403
    assert no_claim.json()["code"] == "insufficient_permission"

    reader = _client().get(
        "/api/v1/mcp/ferramentas",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="mcp:read portal:read"),
    )
    assert reader.status_code == 403
    assert reader.json()["code"] == "insufficient_permission"


def test_mcp_rejects_unknown_tool_without_persisting_operation():
    key = "mcp-unknown-tool"
    response = _client().post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:read"),
        json={
            "tool": "ferramenta_inexistente",
            "input": {"case_id": str(uuid4())},
            "idempotency_key": key,
        },
    )

    assert response.status_code == 400
    with psycopg.connect(_admin_url()) as conn:
        result = conn.execute(
            "SELECT 1 FROM f102_mcp_operation_results "
            "WHERE tenant_id = %s AND idempotency_key = %s",
            (TENANT_A, key),
        ).fetchone()
    assert result is None


@pytest.mark.parametrize(
    "scope", ["mcp:read casos:read", "mcp:read casos:write", "mcp:read casos:read casos:write"]
)
def test_mcp_tools_endpoint_matches_overview_for_same_identity(scope: str):
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope=scope)

    tools_response = _client().get("/api/v1/mcp/ferramentas", headers=headers)
    overview_response = _client().get("/api/v1/mcp/overview", headers=headers)

    assert tools_response.status_code == 200
    assert overview_response.status_code == 200
    assert tools_response.json() == overview_response.json()["tools"]


def test_mcp_read_is_tenant_scoped_and_replay_is_idempotent():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    payload = {
        "tool": "consultar_processo",
        "input": {"case_id": str(case_a)},
        "idempotency_key": "mcp-read-case-a",
    }
    client = _client()
    first = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:read"),
        json=payload,
    )
    replay = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:read"),
        json=payload,
    )
    assert first.status_code == 200
    assert first.json()["replayed"] is False
    assert replay.status_code == 200
    assert replay.json()["replayed"] is True
    assert replay.json()["operation_id"] == first.json()["operation_id"]
    assert replay.json()["result"] == first.json()["result"]

    conflict = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:read"),
        json={**payload, "input": {"case_id": str(uuid4())}},
    )
    assert conflict.status_code == 409

    cross_tenant = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-b", tenant_id=TENANT_B, scope="mcp:read casos:read"),
        json={**payload, "idempotency_key": "mcp-read-cross-tenant"},
    )
    assert cross_tenant.status_code == 404


def test_mcp_update_is_authorized_audited_and_replayed():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    payload = {
        "tool": "atualizar_processo",
        "input": {"case_id": str(case_a), "patch": {"priority": "medium"}},
        "idempotency_key": "mcp-update-case-a",
    }
    client = _client()
    response = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:write"),
        json=payload,
    )
    replay = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:write"),
        json=payload,
    )
    assert response.status_code == 200
    assert response.json()["result"]["case"]["priority"] == "medium"
    assert replay.status_code == 200
    assert replay.json()["replayed"] is True
    with psycopg.connect(_admin_url()) as conn:
        audit = conn.execute(
            "SELECT action FROM f102_case_audit_events WHERE case_id = %s ORDER BY created_at, id",
            (case_a,),
        ).fetchall()
        operations = conn.execute(
            "SELECT tool, actor_user_id, request_id, input_hash, output_hash, event_hash "
            "FROM f102_mcp_operation_results "
            "WHERE tenant_id = %s AND idempotency_key = %s",
            (TENANT_A, "mcp-update-case-a"),
        ).fetchone()
    assert [row[0] for row in audit][-1] == "case.updated.mcp"
    assert operations[0] == "atualizar_processo"
    assert operations[1] == "user-a"
    assert operations[2]
    assert len(operations[3]) == 64
    assert len(operations[4]) == 64
    assert len(operations[5]) == 64

    reader = client.post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="reader-a", tenant_id=TENANT_A, scope="mcp:read casos:read"),
        json={**payload, "idempotency_key": "mcp-reader-update"},
    )
    assert reader.status_code == 403


def test_mcp_update_rejects_empty_patch_without_persisting_operation():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]

    key = "mcp-update-empty-patch"
    response = _client().post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:write"),
        json={
            "tool": "atualizar_processo",
            "input": {"case_id": str(case_a), "patch": {}},
            "idempotency_key": key,
        },
    )

    assert response.status_code == 422
    with psycopg.connect(_admin_url()) as conn:
        result = conn.execute(
            "SELECT 1 FROM f102_mcp_operation_results "
            "WHERE tenant_id = %s AND idempotency_key = %s",
            (TENANT_A, key),
        ).fetchone()
    assert result is None


def test_mcp_rejects_tenant_fields_in_tool_input():
    response = _client().post(
        "/api/v1/mcp/executar",
        headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:read"),
        json={
            "tool": "consultar_processo",
            "input": {"case_id": str(uuid4()), "tenant_id": str(TENANT_B)},
            "idempotency_key": "mcp-forged-tenant",
        },
    )
    assert response.status_code == 400
    assert response.json()["code"] == "request_rejected"


def test_mcp_operation_results_are_rls_protected_and_append_only():
    with psycopg.connect(_runtime_url()) as conn:
        with conn.transaction():
            conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
            conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
            rows = conn.execute("SELECT tenant_id FROM f102_mcp_operation_results").fetchall()
            assert rows
            assert {row[0] for row in rows} == {TENANT_A}
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                conn.execute(
                    "DELETE FROM f102_mcp_operation_results WHERE tenant_id = %s", (TENANT_A,)
                )


def test_mcp_same_key_concurrent_update_has_one_effect():
    with psycopg.connect(_admin_url()) as conn:
        case_a = conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s", (TENANT_A,)
        ).fetchone()[0]
    payload = {
        "tool": "atualizar_processo",
        "input": {"case_id": str(case_a), "patch": {"priority": "urgent"}},
        "idempotency_key": "mcp-concurrent-update",
    }
    with psycopg.connect(_admin_url()) as conn:
        audit_before = conn.execute(
            "SELECT count(*) FROM f102_case_audit_events "
            "WHERE tenant_id = %s AND case_id = %s AND action = 'case.updated.mcp'",
            (TENANT_A, case_a),
        ).fetchone()[0]

    def call() -> tuple[int, dict[str, object]]:
        response = _client().post(
            "/api/v1/mcp/executar",
            headers=_headers(subject="user-a", tenant_id=TENANT_A, scope="mcp:read casos:write"),
            json=payload,
        )
        return response.status_code, response.json()

    with ThreadPoolExecutor(max_workers=10) as executor:
        responses = list(executor.map(lambda _: call(), range(10)))

    assert [status for status, _ in responses] == [200] * 10
    bodies = [body for _, body in responses]
    assert sum(body["replayed"] is False for body in bodies) == 1
    assert sum(body["replayed"] is True for body in bodies) == 9
    assert len({body["operation_id"] for body in bodies}) == 1
    with psycopg.connect(_admin_url()) as conn:
        result_count = conn.execute(
            "SELECT count(*) FROM f102_mcp_operation_results "
            "WHERE tenant_id = %s AND idempotency_key = %s",
            (TENANT_A, "mcp-concurrent-update"),
        ).fetchone()[0]
        audit_count = conn.execute(
            "SELECT count(*) FROM f102_case_audit_events "
            "WHERE tenant_id = %s AND case_id = %s AND action = 'case.updated.mcp'",
            (TENANT_A, case_a),
        ).fetchone()[0]
    assert result_count == 1
    assert audit_count - audit_before == 1
