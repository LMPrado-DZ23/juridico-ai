"""Prepara dados sintéticos para o E2E autenticado do console MCP.

Este script só aceita um PostgreSQL local e exige uma flag explícita. Ele nunca
deve ser apontado para um banco de produção ou para dados de cliente.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path
from uuid import UUID

import psycopg
from psycopg.conninfo import make_conninfo
from psycopg.sql import SQL, Identifier, Literal

TENANT_A = UUID("00000000-0000-4000-8000-0000000000a1")
TENANT_B = UUID("00000000-0000-4000-8000-0000000000b1")
CASE_A = UUID("00000000-0000-4000-8000-0000000000c1")
CASE_B = UUID("00000000-0000-4000-8000-0000000000d1")
APP_ROLE = "dz23_mcp_e2e_app"
APP_PASSWORD = "dz23-mcp-e2e-test-only-password"


def admin_url() -> str:
    value = os.getenv("DZ23_TEST_ADMIN_DATABASE_URL") or os.getenv("DZ23_TEST_DATABASE_URL")
    if not value:
        raise RuntimeError("DZ23_TEST_ADMIN_DATABASE_URL ou DZ23_TEST_DATABASE_URL é obrigatório")
    if os.getenv("DZ23_E2E_ALLOW_SYNTHETIC") != "1":
        raise RuntimeError(
            "Defina DZ23_E2E_ALLOW_SYNTHETIC=1 para preparar somente dados sintéticos"
        )
    if not any(host in value for host in ("127.0.0.1", "localhost")):
        raise RuntimeError("O seed E2E só aceita PostgreSQL local")
    return value


def migration(name: str) -> str:
    return (Path(__file__).parents[1] / "migrations" / name).read_text(encoding="utf-8")


def runtime_url() -> str:
    return make_conninfo(admin_url(), user=APP_ROLE, password=APP_PASSWORD)


def setup() -> None:
    with psycopg.connect(admin_url(), autocommit=True) as conn:
        if conn.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)).fetchone():
            conn.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(APP_ROLE)))
            conn.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(APP_ROLE)))
        conn.execute(
            SQL("CREATE ROLE {} LOGIN PASSWORD {} NOSUPERUSER NOBYPASSRLS").format(
                Identifier(APP_ROLE), Literal(APP_PASSWORD)
            )
        )
        for table in (
            "f017_case_confirmed_deadlines",
            "f102_cases",
            "f102_case_audit_events",
            "f102_mcp_operation_results",
            "f102_memberships",
            "f102_tenants",
        ):
            conn.execute(SQL("DROP TABLE IF EXISTS {} CASCADE").format(Identifier(table)))
        conn.execute(migration("001_f1_02_tenants_memberships_cases.up.sql"))
        conn.execute(migration("002_f1_04_case_fields_audit.up.sql"))
        conn.execute(migration("003_f1_05_mcp_operations.up.sql"))
        conn.execute(migration("017_case_confirmed_deadlines.up.sql"))
        conn.execute(SQL("GRANT USAGE ON SCHEMA public TO {}").format(Identifier(APP_ROLE)))
        conn.execute(
            SQL(
                "GRANT SELECT, INSERT, UPDATE ON f102_tenants, f102_memberships, f102_cases TO {}"
            ).format(Identifier(APP_ROLE))
        )
        conn.execute(
            SQL(
                "GRANT SELECT, INSERT ON f102_case_audit_events, f102_mcp_operation_results TO {}"
            ).format(Identifier(APP_ROLE))
        )
        conn.execute(
            SQL("GRANT SELECT, INSERT, UPDATE ON f017_case_confirmed_deadlines TO {}").format(
                Identifier(APP_ROLE)
            )
        )
        conn.execute(
            "INSERT INTO f102_tenants (id, name) VALUES (%s, %s), (%s, %s)",
            (TENANT_A, "Tenant A E2E", TENANT_B, "Tenant B E2E"),
        )
        conn.execute(
            """
            INSERT INTO f102_memberships (tenant_id, user_id, display_name, role)
            VALUES (%s, 'e2e-user-a', 'Usuário E2E A', 'advogado'),
                   (%s, 'e2e-user-b', 'Usuário E2E B', 'advogado')
            """,
            (TENANT_A, TENANT_B),
        )
        conn.execute(
            """
            INSERT INTO f102_cases (id, tenant_id, title, process_number, status, priority)
            VALUES (%s, %s, 'Caso E2E A', '0000001-00.2026.8.00.0001', 'active', 'high'),
                   (%s, %s, 'Caso E2E B', '0000002-00.2026.8.00.0001', 'active', 'low')
            """,
            (CASE_A, TENANT_A, CASE_B, TENANT_B),
        )
    print(f"DZ23_DATABASE_URL={runtime_url()}")
    print(f"DZ23_E2E_TENANT_A={TENANT_A}")
    print(f"DZ23_E2E_TENANT_B={TENANT_B}")
    print(f"DZ23_E2E_CASE_A={CASE_A}")
    print(f"DZ23_E2E_CASE_B={CASE_B}")


def cleanup() -> None:
    with psycopg.connect(admin_url(), autocommit=True) as conn:
        for table in (
            "f102_cases",
            "f102_case_audit_events",
            "f102_mcp_operation_results",
            "f102_memberships",
            "f102_tenants",
        ):
            conn.execute(SQL("DROP TABLE IF EXISTS {} CASCADE").format(Identifier(table)))
        if conn.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (APP_ROLE,)).fetchone():
            conn.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(APP_ROLE)))
            conn.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(APP_ROLE)))


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in {"setup", "cleanup"}:
        raise SystemExit("Uso: seed_mcp_e2e.py setup|cleanup")
    (setup if sys.argv[1] == "setup" else cleanup)()
