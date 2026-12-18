from __future__ import annotations

import os
from collections.abc import Iterator

import psycopg
import pytest
from psycopg.conninfo import make_conninfo
from psycopg.sql import SQL, Identifier, Literal

pytestmark = pytest.mark.integration

APP_ROLE = "dz23_test_app"
APP_PASSWORD = "dz23-test-only-password"


def _database_url() -> str:
    value = os.getenv("DZ23_TEST_DATABASE_URL")
    if not value:
        pytest.skip("DZ23_TEST_DATABASE_URL não configurada; suíte PostgreSQL não é unitária")
    return value


@pytest.fixture(scope="module", autouse=True)
def isolated_schema() -> Iterator[None]:
    """Prepara somente o banco efêmero indicado pela variável de teste."""
    admin_url = os.getenv("DZ23_TEST_ADMIN_DATABASE_URL", _database_url())
    with psycopg.connect(admin_url, autocommit=True) as conn:
        with conn.cursor() as cur:
            if cur.execute(
                "SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)
            ).fetchone():
                cur.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(APP_ROLE)))
                cur.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(APP_ROLE)))
            cur.execute(
                SQL("CREATE ROLE {} LOGIN PASSWORD {} NOSUPERUSER NOBYPASSRLS").format(
                    Identifier(APP_ROLE), Literal(APP_PASSWORD)
                )
            )
            cur.execute("DROP TABLE IF EXISTS dz23_cases")
            cur.execute("DROP TABLE IF EXISTS dz23_tenants")
            cur.execute(
                """
                CREATE TABLE dz23_tenants (
                    id text PRIMARY KEY,
                    name text NOT NULL
                );
                CREATE TABLE dz23_cases (
                    id text PRIMARY KEY,
                    tenant_id text NOT NULL REFERENCES dz23_tenants(id),
                    title text NOT NULL
                );
                INSERT INTO dz23_tenants (id, name)
                VALUES ('tenant-a', 'Tenant A'), ('tenant-b', 'Tenant B');
                INSERT INTO dz23_cases (id, tenant_id, title)
                VALUES ('case-a', 'tenant-a', 'Caso A'), ('case-b', 'tenant-b', 'Caso B');
                ALTER TABLE dz23_cases ENABLE ROW LEVEL SECURITY;
                ALTER TABLE dz23_cases FORCE ROW LEVEL SECURITY;
                CREATE POLICY dz23_cases_select ON dz23_cases
                    FOR SELECT USING (
                        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')
                    );
                CREATE POLICY dz23_cases_insert ON dz23_cases
                    FOR INSERT WITH CHECK (
                        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')
                    );
                CREATE POLICY dz23_cases_update ON dz23_cases
                    FOR UPDATE USING (
                        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')
                    ) WITH CHECK (
                        tenant_id = NULLIF(current_setting('app.tenant_id', true), '')
                    );
                GRANT USAGE ON SCHEMA public TO dz23_test_app;
                GRANT SELECT, INSERT, UPDATE ON dz23_cases TO dz23_test_app;
                """
            )
    yield
    with psycopg.connect(admin_url, autocommit=True) as conn:
        with conn.cursor() as cur:
            cur.execute("DROP TABLE IF EXISTS dz23_cases")
            cur.execute("DROP TABLE IF EXISTS dz23_tenants")
            if cur.execute(
                "SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)
            ).fetchone():
                cur.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(APP_ROLE)))
                cur.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(APP_ROLE)))


def _app_url() -> str:
    return make_conninfo(_database_url(), user=APP_ROLE, password=APP_PASSWORD)


def _set_tenant(conn: psycopg.Connection, tenant_id: str) -> None:
    conn.execute("SELECT set_config('app.tenant_id', %s, true)", (tenant_id,))


def test_runtime_role_does_not_bypass_rls():
    with psycopg.connect(_database_url()) as conn:
        assert conn.execute(
            "SELECT rolbypassrls FROM pg_roles WHERE rolname = %s", (APP_ROLE,)
        ).fetchone() == (False,)


def test_tenant_a_cannot_read_tenant_b_rows():
    with psycopg.connect(_app_url()) as conn:
        with conn.transaction():
            _set_tenant(conn, "tenant-a")
            rows = conn.execute("SELECT id FROM dz23_cases ORDER BY id").fetchall()
            assert rows == [("case-a",)]


def test_insert_with_a_forged_tenant_is_rejected_by_rls():
    with psycopg.connect(_app_url()) as conn:
        with conn.transaction():
            _set_tenant(conn, "tenant-a")
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                conn.execute(
                    "INSERT INTO dz23_cases (id, tenant_id, title) VALUES (%s, %s, %s)",
                    ("case-forged", "tenant-b", "Tentativa"),
                )


def test_update_cannot_move_a_row_to_another_tenant():
    with psycopg.connect(_app_url()) as conn:
        with conn.transaction():
            _set_tenant(conn, "tenant-a")
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                conn.execute(
                    "UPDATE dz23_cases SET tenant_id = %s WHERE id = %s",
                    ("tenant-b", "case-a"),
                )
