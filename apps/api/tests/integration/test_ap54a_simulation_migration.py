from __future__ import annotations

import os
from collections.abc import Iterator
from pathlib import Path
from uuid import uuid4

import psycopg
import pytest
from psycopg.conninfo import make_conninfo
from psycopg.sql import SQL, Identifier, Literal

pytestmark = pytest.mark.integration

ROLE = "dz23_simulacao_app"
PASSWORD = f"test-only-{uuid4().hex}"
MIGRATION = Path(__file__).parents[2] / "migrations" / "015_ap54_simulation_foundation.up.sql"


def _admin_url() -> str:
    value = os.getenv("DZ23_TEST_ADMIN_DATABASE_URL") or os.getenv("DZ23_TEST_DATABASE_URL")
    if not value:
        pytest.skip("DZ23_TEST_DATABASE_URL não configurada; PostgreSQL real não foi verificado")
    return value


@pytest.fixture(scope="module")
def simulation_database() -> Iterator[str]:
    admin_url = _admin_url()
    try:
        with psycopg.connect(admin_url, autocommit=True) as conn:
            conn.execute("DROP SCHEMA IF EXISTS simulacao CASCADE")
            conn.execute("DROP TABLE IF EXISTS public.ap54a_real_domain")
            if conn.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (ROLE,)).fetchone():
                conn.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(ROLE)))
                conn.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(ROLE)))
            conn.execute(
                SQL("CREATE ROLE {} LOGIN PASSWORD {} NOSUPERUSER NOBYPASSRLS NOINHERIT").format(
                    Identifier(ROLE), Literal(PASSWORD)
                )
            )
            conn.execute("CREATE TABLE public.ap54a_real_domain (id uuid PRIMARY KEY)")
            conn.execute(MIGRATION.read_text(encoding="utf-8"))
    except psycopg.errors.InsufficientPrivilege as exc:
        pytest.skip(f"DSN não permite preparar banco efêmero: {exc}")

    try:
        yield make_conninfo(admin_url, user=ROLE, password=PASSWORD)
    finally:
        with psycopg.connect(admin_url, autocommit=True) as conn:
            conn.execute("DROP SCHEMA IF EXISTS simulacao CASCADE")
            conn.execute("DROP TABLE IF EXISTS public.ap54a_real_domain")
            if conn.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (ROLE,)).fetchone():
                conn.execute(SQL("DROP OWNED BY {} CASCADE").format(Identifier(ROLE)))
                conn.execute(SQL("DROP ROLE IF EXISTS {}").format(Identifier(ROLE)))


def test_dedicated_role_can_write_only_simulation_and_cannot_write_real_domain(
    simulation_database: str,
):
    session_id = uuid4()
    with psycopg.connect(simulation_database) as conn:
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(uuid4()),))
        conn.execute(
            """
            INSERT INTO simulacao.sessoes
                (id, tenant_id, max_rounds, max_tokens)
            VALUES (%s, current_setting('app.tenant_id')::uuid, 3, 200000)
            """,
            (session_id,),
        )
        for statement in (
            "INSERT INTO public.ap54a_real_domain (id) VALUES (%s)",
            "UPDATE public.ap54a_real_domain SET id = %s",
            "DELETE FROM public.ap54a_real_domain",
        ):
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                params = () if statement.startswith("DELETE") else (uuid4(),)
                conn.execute(statement, params)
            conn.rollback()


def test_sql_guard_rejects_real_schema_for_dedicated_role(simulation_database: str):
    with psycopg.connect(simulation_database) as conn:
        with pytest.raises(
            psycopg.errors.InsufficientPrivilege,
            match="escrita_fora_do_schema_simulacao",
        ):
            conn.execute(
                "SELECT simulacao.assert_write_target(%s, %s)",
                ("public", "ap54a_real_domain"),
            )
