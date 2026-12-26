"""F1-13: rollback da migration 005 e planos das consultas do Portal.

Os testes usam PostgreSQL real. O teste de rollback cria um database temporário
por execução; o teste de plano reutiliza a fixture Portal já existente, que
reconstrói somente objetos sintéticos do domínio F1.
"""

from __future__ import annotations

import json
from pathlib import Path
from uuid import uuid4

import psycopg
import pytest
from psycopg.sql import SQL, Identifier
from test_cases_api import (  # noqa: F401 - fixtures/helpers compartilhados
    TENANT_A,
    TENANT_B,
    _admin_url,
    f102_database,
)
from test_portal_api import CLIENT_A, CLIENT_B  # noqa: F401

pytestmark = pytest.mark.integration

# Ao executar esta fatia isoladamente, registre as fixtures autouse da base F1
# e a fixture Portal compartilhada; a suíte completa já coleta os módulos, mas
# um teste focalizado não deve depender da ordem de descoberta do pytest.
pytest_plugins = ("test_cases_api", "test_portal_api")

_MIGRATIONS = (
    "001_f1_02_tenants_memberships_cases.up.sql",
    "002_f1_04_case_fields_audit.up.sql",
    "003_f1_05_mcp_operations.up.sql",
    "004_f1_10_portal_access.up.sql",
)
_MIGRATION_005_UP = "005_f1_11_canonical_clients_portal_lifecycle.up.sql"
_MIGRATION_005_DOWN = "005_f1_11_canonical_clients_portal_lifecycle.down.sql"


def _migration_path(name: str) -> Path:
    return Path(__file__).parents[2] / "migrations" / name


def _apply(conn: psycopg.Connection, name: str) -> None:
    conn.execute(_migration_path(name).read_text(encoding="utf-8"))


def _exists(conn: psycopg.Connection, query: str, value: str) -> bool:
    return conn.execute(query, (value,)).fetchone() is not None


@pytest.fixture
def f113_migration_database():
    """Cria um database temporário para não misturar rollback com outros testes."""

    database_name = f"dz23_f113_{uuid4().hex[:16]}"
    admin_url = _admin_url()
    with psycopg.connect(admin_url, autocommit=True) as conn:
        conn.execute(SQL("CREATE DATABASE {} ").format(Identifier(database_name)))

    database_url = psycopg.conninfo.make_conninfo(admin_url, dbname=database_name)
    try:
        yield database_url
    finally:
        with psycopg.connect(admin_url, autocommit=True) as conn:
            conn.execute(
                """
                SELECT pg_terminate_backend(pid)
                FROM pg_stat_activity
                WHERE datname = %s AND pid <> pg_backend_pid()
                """,
                (database_name,),
            )
            conn.execute(SQL("DROP DATABASE IF EXISTS {} ").format(Identifier(database_name)))


def _assert_migration_005_objects(conn: psycopg.Connection) -> None:
    for table in (
        "f103_clients",
        "f104_portal_client_grants",
        "f104_portal_access_events",
    ):
        assert _exists(
            conn,
            "SELECT 1 FROM pg_class WHERE relname = %s AND relkind = 'r'",
            table,
        ), f"tabela ausente após up: {table}"

    for index in (
        "f103_clients_tenant_legacy_id_key",
        "f103_clients_tenant_status_idx",
        "f104_grants_user_active_idx",
        "f104_access_events_tenant_created_idx",
        "f102_cases_portal_publication_idx",
    ):
        assert _exists(
            conn,
            "SELECT 1 FROM pg_class WHERE relname = %s AND relkind = 'i'",
            index,
        ), f"índice ausente após up: {index}"

    for column in (
        "client_uuid",
        "portal_publication_status",
        "portal_published_at",
        "portal_published_by",
        "portal_revoked_at",
        "portal_revoked_by",
    ):
        assert conn.execute(
            """
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'f102_cases' AND column_name = %s
            """,
            (column,),
        ).fetchone(), f"coluna ausente após up: {column}"

    for table in (
        "f103_clients",
        "f104_portal_client_grants",
        "f104_portal_access_events",
    ):
        assert conn.execute(
            """
            SELECT relrowsecurity, relforcerowsecurity
            FROM pg_class
            WHERE relname = %s
            """,
            (table,),
        ).fetchone() == (True, True), f"RLS não está habilitado/forçado em {table}"


def test_migration_005_supports_up_down_up_in_an_isolated_database(f113_migration_database):
    """A migration completa o ciclo reversível sem deixar objetos da fatia."""

    with psycopg.connect(f113_migration_database, autocommit=True) as conn:
        for migration in _MIGRATIONS:
            _apply(conn, migration)

        _apply(conn, _MIGRATION_005_UP)
        _assert_migration_005_objects(conn)

        _apply(conn, _MIGRATION_005_DOWN)

        for table in (
            "f103_clients",
            "f104_portal_client_grants",
            "f104_portal_access_events",
        ):
            assert not _exists(
                conn,
                "SELECT 1 FROM pg_class WHERE relname = %s AND relkind = 'r'",
                table,
            ), f"tabela residual após down: {table}"

        for index in (
            "f103_clients_tenant_legacy_id_key",
            "f103_clients_tenant_status_idx",
            "f104_grants_user_active_idx",
            "f104_access_events_tenant_created_idx",
            "f102_cases_portal_publication_idx",
        ):
            assert not _exists(
                conn,
                "SELECT 1 FROM pg_class WHERE relname = %s AND relkind = 'i'",
                index,
            ), f"índice residual após down: {index}"

        assert conn.execute(
            """
            SELECT count(*) FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'f102_cases'
              AND column_name IN (
                  'client_uuid', 'portal_publication_status', 'portal_published_at',
                  'portal_published_by', 'portal_revoked_at', 'portal_revoked_by'
              )
            """
        ).fetchone() == (0,)

        # A base da F1-02 permanece utilizável entre o down e o segundo up.
        assert conn.execute("SELECT count(*) FROM f102_cases").fetchone() == (0,)

        _apply(conn, _MIGRATION_005_UP)
        _assert_migration_005_objects(conn)


def _json_plan(value: object) -> object:
    if isinstance(value, str):
        return json.loads(value)
    return value


def _plan_index_names(plan: object) -> set[str]:
    names: set[str] = set()

    def visit(node: object) -> None:
        if isinstance(node, dict):
            index_name = node.get("Index Name")
            if isinstance(index_name, str):
                names.add(index_name)
            for child in node.values():
                visit(child)
        elif isinstance(node, list):
            for child in node:
                visit(child)

    visit(plan)
    return names


def _explain_json(conn: psycopg.Connection, query: str, params: tuple[object, ...]) -> object:
    row = conn.execute(
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + query,
        params,
    ).fetchone()
    assert row is not None
    return _json_plan(row[0])


def test_portal_queries_use_declared_indexes_in_real_explain_plans(
    f103_portal_database: None,  # noqa: F811 - fixture compartilhada do Portal
    request: pytest.FixtureRequest,
):
    """Protege os índices do caminho Portal contra regressões silenciosas."""

    def cleanup_synthetic_rows() -> None:
        with psycopg.connect(_admin_url(), autocommit=True) as cleanup_conn:
            cleanup_conn.execute("DELETE FROM f102_cases WHERE title LIKE 'Caso F1-13 %'")
            cleanup_conn.execute(
                "DELETE FROM f104_portal_client_grants WHERE user_id LIKE 'reader-f1-13-%'"
            )
            cleanup_conn.execute(
                "DELETE FROM f103_clients WHERE legacy_client_id LIKE 'f113-support-%'"
            )
            cleanup_conn.execute("DELETE FROM f102_memberships WHERE user_id LIKE 'reader-f1-13-%'")

    request.addfinalizer(cleanup_synthetic_rows)

    from dz23_api.portal import _process_scope_sql

    # Volume sintético suficiente para o planner avaliar o índice sem dados reais.
    published_rows = [
        (
            uuid4(),
            TENANT_A,
            f"Caso F1-13 {index}",
            CLIENT_A,
        )
        for index in range(500)
    ]
    not_published_rows = [
        (
            uuid4(),
            TENANT_A,
            f"Caso F1-13 não publicado {index}",
        )
        for index in range(10000)
    ]
    other_tenant_rows = [
        (
            uuid4(),
            TENANT_B,
            f"Caso F1-13 outro tenant {index}",
            CLIENT_B,
        )
        for index in range(10000)
    ]
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        with conn.cursor() as cursor:
            supporting_rows = [
                (uuid4(), f"reader-f1-13-{index}", uuid4(), f"Cliente apoio {index}")
                for index in range(2000)
            ]
            cursor.executemany(
                """
                INSERT INTO f102_memberships (tenant_id, user_id, display_name, role)
                VALUES (%s, %s, %s, 'leitor_cliente')
                """,
                [
                    (TENANT_A, user_id, display_name)
                    for _, user_id, _, display_name in supporting_rows
                ],
            )
            cursor.executemany(
                """
                INSERT INTO f103_clients (id, tenant_id, display_name, legacy_client_id)
                VALUES (%s, %s, %s, %s)
                """,
                [
                    (client_id, TENANT_A, display_name, f"f113-support-{index}")
                    for index, (_, _, client_id, display_name) in enumerate(supporting_rows)
                ],
            )
            cursor.executemany(
                """
                INSERT INTO f104_portal_client_grants (id, tenant_id, client_id, user_id)
                VALUES (%s, %s, %s, %s)
                """,
                [
                    (uuid4(), TENANT_A, client_id, user_id)
                    for _, user_id, client_id, _ in supporting_rows
                ],
            )
            cursor.execute(
                """
                UPDATE f103_clients
                SET status = 'revoked', revoked_at = now(), revoked_by = 'admin-f1-13'
                    WHERE legacy_client_id LIKE 'f113-support-%%' AND id <> %s
                """,
                (supporting_rows[-1][2],),
            )
            cursor.executemany(
                """
                INSERT INTO f102_cases
                    (id, tenant_id, title, status, client_uuid, portal_publication_status,
                     portal_published_at, portal_published_by)
                    VALUES (%s, %s, %s, 'active', %s, 'published', now(), 'admin-a')
                """,
                published_rows,
            )
            cursor.executemany(
                """
                INSERT INTO f102_cases
                    (id, tenant_id, title, status, client_uuid, portal_publication_status,
                     portal_published_at, portal_published_by)
                    VALUES (%s, %s, %s, 'active', NULL, 'not_published', NULL, NULL)
                """,
                not_published_rows,
            )
            cursor.executemany(
                """
                INSERT INTO f102_cases
                    (id, tenant_id, title, status, client_uuid, portal_publication_status,
                     portal_published_at, portal_published_by)
                    VALUES (%s, %s, %s, 'active', %s, 'published', now(), 'admin-b')
                """,
                other_tenant_rows,
            )
        conn.execute("ANALYZE f102_cases")
        conn.execute("ANALYZE f103_clients")
        conn.execute("ANALYZE f104_portal_client_grants")
        conn.execute("SELECT set_config('app.tenant_id', %s, false)", (str(TENANT_A),))
        target_user = supporting_rows[-1][1]
        conn.execute("SELECT set_config('app.user_id', %s, false)", (target_user,))

        scope = _process_scope_sql()
        process_query = (
            "SELECT c.id, c.title, c.updated_at "
            + scope
            + " ORDER BY c.updated_at DESC, c.id DESC LIMIT 100 OFFSET 0"
        )
        process_plan = _explain_json(conn, process_query, ())
        process_indexes = _plan_index_names(process_plan)
        assert "f102_cases_portal_publication_idx" in process_indexes, (
            "EXPLAIN da listagem Portal não usou o índice de publicação; "
            f"índices observados: {sorted(process_indexes)}; plano: {process_plan}"
        )

        active_clients_query = """
            SELECT c.id, c.display_name
            FROM f103_clients AS c
            JOIN f104_portal_client_grants AS g
              ON g.tenant_id = c.tenant_id AND g.client_id = c.id
            WHERE c.tenant_id = %s
              AND c.status = 'active'
              AND g.user_id = %s
              AND g.status = 'active'
            ORDER BY c.display_name, c.id
        """
        clients_plan = _explain_json(conn, active_clients_query, (TENANT_A, target_user))
        clients_indexes = _plan_index_names(clients_plan)
        assert "f104_grants_user_active_idx" in clients_indexes, (
            "EXPLAIN da resolução dos grants não usou o índice de grants Portal; "
            f"índices observados: {sorted(clients_indexes)}; plano: {clients_plan}"
        )

        active_clients_query = """
            SELECT id, display_name
            FROM f103_clients
            WHERE tenant_id = %s AND status = 'active'
            ORDER BY display_name, id
        """
        active_clients_plan = _explain_json(conn, active_clients_query, (TENANT_A,))
        active_client_indexes = _plan_index_names(active_clients_plan)
        assert "f103_clients_tenant_status_idx" in active_client_indexes, (
            "EXPLAIN da seleção de clientes ativos não usou o índice de clientes Portal; "
            f"índices observados: {sorted(active_client_indexes)}; plano: {active_clients_plan}"
        )
