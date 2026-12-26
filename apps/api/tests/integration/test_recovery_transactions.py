"""Exige PostgreSQL local descartável em DZ23_TEST_RECOVERY_DATABASE_URL."""

import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from uuid import uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.conninfo import conninfo_to_dict
from starlette.requests import Request
from starlette.responses import JSONResponse

from dz23_api import recovery_operations
from dz23_api.auth import Principal
from dz23_api.config import Settings
from dz23_api.recovery import RecoveryInput, issue_codes, request_recovery

pytestmark = pytest.mark.integration


def test_recovery_rows_are_scoped_to_subject_for_runtime_role(database):
    role = "test_recovery_role_" + uuid4().hex
    first, second = uuid4(), uuid4()
    with database() as admin:
        admin.execute(sql.SQL("CREATE ROLE {} NOLOGIN").format(sql.Identifier(role)))
        try:
            schema = admin.execute("SELECT current_schema()").fetchone()[0]
            admin.execute(
                sql.SQL("GRANT USAGE ON SCHEMA {} TO {}").format(
                    sql.Identifier(schema), sql.Identifier(role)
                )
            )
            admin.execute(
                sql.SQL("GRANT SELECT ON security_recovery_codes TO {}").format(
                    sql.Identifier(role)
                )
            )
            for subject in (first, second):
                admin.execute(
                    "INSERT INTO security_recovery_codes (id, subject, digest, expires_at) "
                    "VALUES (%s, %s, %s, now() + interval '1 day')",
                    (uuid4(), subject, "a" * 64),
                )
            with admin.transaction():
                admin.execute(sql.SQL("SET LOCAL ROLE {}").format(sql.Identifier(role)))
                admin.execute("SELECT set_config('app.user_id', %s, true)", (str(first),))
                rows = admin.execute("SELECT subject FROM security_recovery_codes").fetchall()
                assert rows == [(first,)]
        finally:
            admin.execute("RESET ROLE")
            admin.execute(sql.SQL("DROP OWNED BY {}").format(sql.Identifier(role)))
            admin.execute(sql.SQL("DROP ROLE {}").format(sql.Identifier(role)))


@pytest.fixture
def database():
    url = os.environ.get("DZ23_TEST_RECOVERY_DATABASE_URL")
    if not url:
        pytest.skip("PostgreSQL local descartável não configurado")
    params = conninfo_to_dict(url)
    if params.get("host") not in {"localhost", "127.0.0.1", "::1"} or any(
        key in params for key in ("hostaddr", "service", "options")
    ):
        pytest.fail("O teste aceita apenas conexão explícita a PostgreSQL local descartável")
    schema = "test_recovery_" + uuid4().hex
    migrations = Path(__file__).parents[2] / "migrations"
    with psycopg.connect(url, autocommit=True) as admin:
        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
        try:
            admin.execute(sql.SQL("SET search_path TO {}").format(sql.Identifier(schema)))
            for name in (
                "015_security_recovery_codes.up.sql",
                "016_security_recovery_decisions.up.sql",
            ):
                admin.execute((migrations / name).read_text(encoding="utf-8"))

            def connect():
                return psycopg.connect(url, options=f"-c search_path={schema}")

            yield connect
        finally:
            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))


def test_consumption_is_atomic_and_operator_decisions_are_idempotent(database, monkeypatch):
    settings = Settings(
        auth_mode="oidc",
        jwt_issuer="https://issuer.example/auth/v1",
        jwt_audience="authenticated",
        jwt_jwks_url="https://issuer.example/jwks",
        supabase_passkeys_enabled=True,
        passkey_rp_id="example.com",
        passkey_origins="https://app.example.com",
        recovery_codes_enabled=True,
        recovery_codes_pepper="synthetic-test-pepper-12345678901234567890",
    )
    request = Request({"type": "http", "method": "POST", "path": "/", "headers": []})
    subject = str(uuid4())
    with database() as connection:
        codes = issue_codes(request, Principal(subject, None, None), connection, settings).codigos

    def consume():
        with database() as connection:
            return request_recovery(
                RecoveryInput(codigo=codes[0]),
                request,
                Principal(subject, None, None, supabase_aal="aal1"),
                connection,
                settings,
            )

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda _: consume(), range(2)))
    accepted = [result for result in results if not isinstance(result, JSONResponse)]
    assert len(accepted) == 1
    assert [result.status_code for result in results if isinstance(result, JSONResponse)] == [400]
    with database() as connection:
        assert (
            connection.execute("SELECT count(*) FROM security_recovery_requests").fetchone()[0] == 1
        )
        assert (
            connection.execute("SELECT count(*) FROM security_recovery_events").fetchone()[0] == 1
        )
        assert (
            connection.execute(
                "SELECT count(*) FROM security_recovery_codes WHERE used_at IS NULL "
                "AND invalidated_at IS NULL"
            ).fetchone()[0]
            == 0
        )
    monkeypatch.setattr(recovery_operations, "_require_operator", lambda _: None)
    evidence = uuid4()
    with database() as connection:
        assert (
            recovery_operations.decide_request(
                connection, accepted[0].id, "concluida", evidence, external_verified=True
            )
            == "concluida"
        )
        assert (
            recovery_operations.decide_request(
                connection, accepted[0].id, "concluida", evidence, external_verified=True
            )
            == "concluida"
        )
        with pytest.raises(ValueError):
            recovery_operations.decide_request(connection, accepted[0].id, "rejeitada", evidence)
    with database() as connection:
        assert (
            connection.execute("SELECT count(*) FROM security_recovery_events").fetchone()[0] == 2
        )


def test_event_failure_rolls_back_code_and_request(database):
    settings = Settings(
        auth_mode="oidc",
        jwt_issuer="https://issuer.example/auth/v1",
        jwt_audience="authenticated",
        jwt_jwks_url="https://issuer.example/jwks",
        supabase_passkeys_enabled=True,
        passkey_rp_id="example.com",
        passkey_origins="https://app.example.com",
        recovery_codes_enabled=True,
        recovery_codes_pepper="synthetic-test-pepper-12345678901234567890",
    )
    request = Request({"type": "http", "method": "POST", "path": "/", "headers": []})
    subject = str(uuid4())
    with database() as connection:
        code = issue_codes(request, Principal(subject, None, None), connection, settings).codigos[0]

    class FailingEvents:
        def __init__(self, connection):
            self.connection = connection

        def execute(self, query, params=None):
            if query.startswith("INSERT INTO security_recovery_events"):
                raise RuntimeError("falha sintética de auditoria")
            return self.connection.execute(query, params)

        def commit(self):
            self.connection.commit()

    with pytest.raises(RuntimeError), database() as connection:
        request_recovery(
            RecoveryInput(codigo=code),
            request,
            Principal(subject, None, None, supabase_aal="aal1"),
            FailingEvents(connection),
            settings,
        )
    with database() as connection:
        assert (
            connection.execute("SELECT count(*) FROM security_recovery_requests").fetchone()[0] == 0
        )
        assert (
            connection.execute(
                "SELECT count(*) FROM security_recovery_codes WHERE used_at IS NOT NULL "
                "OR invalidated_at IS NOT NULL"
            ).fetchone()[0]
            == 0
        )
