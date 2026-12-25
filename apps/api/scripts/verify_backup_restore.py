"""Verifica localmente dump/restore PostgreSQL em bancos temporários.

Este script não conhece nem acessa Supabase remoto. Ele aplica as migrations do
repositório em um banco de origem temporário, insere somente dados sintéticos,
cria um dump custom-format, restaura em outro banco temporário vazio e compara
o catálogo relevante e um registro do domínio Portal.

Execução padrão (Linux/macOS ou Windows com PostgreSQL client no PATH)::

    uv run --project apps/api python apps/api/scripts/verify_backup_restore.py

Quando o Python/psycopg está no host, mas os binários PostgreSQL estão em um
container, ``--pg-client-prefix`` permite executar os clientes via Docker. A
entrada do dump é enviada por stdin ao container, portanto nenhum arquivo do
host precisa estar montado nele.
"""

from __future__ import annotations

import argparse
import os
import shlex
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from uuid import uuid4

import psycopg
from psycopg import sql
from psycopg.conninfo import conninfo_to_dict, make_conninfo

MIGRATIONS_DIR = Path(__file__).resolve().parents[1] / "migrations"
SYNTHETIC_TENANT_A = "11111111-1111-4111-8111-111111111111"
SYNTHETIC_TENANT_B = "22222222-2222-4222-8222-222222222222"
SYNTHETIC_USER = "f1-14-backup-reader"
SYNTHETIC_CLIENT = "33333333-3333-4333-8333-333333333333"
SYNTHETIC_CASE = "44444444-4444-4444-8444-444444444444"
SYNTHETIC_EVENT = "55555555-5555-4555-8555-555555555555"
SYNTHETIC_GRANT = "66666666-6666-4666-8666-666666666666"
SYNTHETIC_ACCESS_EVENT = "77777777-7777-4777-8777-777777777777"
SYNTHETIC_TITLE = "Caso sintético F1-14 backup-restore"

RELEVANT_TABLES = (
    "f102_tenants",
    "f102_memberships",
    "f102_cases",
    "f102_case_audit_events",
    "f102_mcp_operation_results",
    "f103_portal_client_access",
    "f103_clients",
    "f104_portal_client_grants",
    "f104_portal_access_events",
)


@dataclass(frozen=True)
class ClientRunner:
    prefix: tuple[str, ...]

    @property
    def via_container(self) -> bool:
        return bool(self.prefix)

    def command(
        self, executable: str, *args: str, env_vars: dict[str, str] | None = None
    ) -> list[str]:
        if env_vars and self.via_container:
            if self.prefix[:2] != ("docker", "exec"):
                raise RuntimeError("env_vars no cliente PostgreSQL em container exige docker exec")
            flags = [item for key, value in env_vars.items() for item in ("-e", f"{key}={value}")]
            return [*self.prefix[:2], *flags, *self.prefix[2:], executable, *args]
        return [*self.prefix, executable, *args]


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--admin-dsn",
        default=os.getenv("DZ23_TEST_ADMIN_DATABASE_URL") or os.getenv("DZ23_TEST_DATABASE_URL"),
        help="DSN usado somente pelo psycopg para criar/remover bancos temporários.",
    )
    parser.add_argument(
        "--pg-dsn",
        default=os.getenv("DZ23_BACKUP_PG_CLIENT_DSN")
        or os.getenv("DZ23_TEST_ADMIN_DATABASE_URL")
        or os.getenv("DZ23_TEST_DATABASE_URL"),
        help="DSN alcançável pelos binários pg_dump/pg_restore.",
    )
    parser.add_argument(
        "--pg-client-prefix",
        default=os.getenv("DZ23_PG_CLIENT_PREFIX", ""),
        help="Prefixo opcional, por exemplo: 'docker exec -i dz23-api-test'.",
    )
    parser.add_argument("--pg-dump", default="pg_dump")
    parser.add_argument("--pg-restore", default="pg_restore")
    return parser


def _redact_dsn(value: str) -> str:
    try:
        parsed = conninfo_to_dict(value)
        if parsed.get("password"):
            parsed["password"] = "***"
        return make_conninfo(**parsed)
    except (KeyError, ValueError):
        return "<DSN inválido ou não exibido>"


def _database_url(base_dsn: str, database: str) -> str:
    return make_conninfo(base_dsn, dbname=database)


def _admin_database_name(admin_dsn: str) -> str:
    return conninfo_to_dict(admin_dsn).get("dbname") or "postgres"


def _create_database(admin_dsn: str, database: str) -> str:
    with psycopg.connect(admin_dsn, autocommit=True) as conn:
        conn.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(database)))
    return _database_url(admin_dsn, database)


def _drop_database(admin_dsn: str, database: str) -> None:
    with psycopg.connect(admin_dsn, autocommit=True) as conn:
        conn.execute(
            """
            SELECT pg_terminate_backend(pid)
            FROM pg_stat_activity
            WHERE datname = %s AND pid <> pg_backend_pid()
            """,
            (database,),
        )
        conn.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(database)))


def _apply_migrations(database_dsn: str) -> None:
    migrations = sorted(MIGRATIONS_DIR.glob("*.up.sql"))
    if not migrations:
        raise RuntimeError(f"nenhuma migration encontrada em {MIGRATIONS_DIR}")
    with psycopg.connect(database_dsn, autocommit=True) as conn:
        for migration in migrations:
            conn.execute(migration.read_text(encoding="utf-8"))


def _insert_synthetic_data(database_dsn: str) -> None:
    with psycopg.connect(database_dsn, autocommit=True) as conn:
        # A validação de evento do Portal exige que a identidade do ator venha
        # do contexto de sessão, exatamente como na API.
        conn.execute("SELECT set_config('app.user_id', %s, false)", (SYNTHETIC_USER,))
        conn.execute(
            """
            INSERT INTO f102_tenants (id, name)
            VALUES (%s, 'Tenant sintético F1-14 A'), (%s, 'Tenant sintético F1-14 B')
            """,
            (SYNTHETIC_TENANT_A, SYNTHETIC_TENANT_B),
        )
        conn.execute(
            """
            INSERT INTO f102_memberships (tenant_id, user_id, display_name, role)
            VALUES (%s, %s, 'Leitor sintético F1-14', 'leitor_cliente')
            """,
            (SYNTHETIC_TENANT_A, SYNTHETIC_USER),
        )
        conn.execute(
            """
            INSERT INTO f103_clients (id, tenant_id, display_name, legacy_client_id)
            VALUES (%s, %s, 'Cliente sintético F1-14', 'f114-synthetic-client')
            """,
            (SYNTHETIC_CLIENT, SYNTHETIC_TENANT_A),
        )
        conn.execute(
            """
            INSERT INTO f104_portal_client_grants (id, tenant_id, client_id, user_id)
            VALUES (%s, %s, %s, %s)
            """,
            (SYNTHETIC_GRANT, SYNTHETIC_TENANT_A, SYNTHETIC_CLIENT, SYNTHETIC_USER),
        )
        conn.execute(
            """
            INSERT INTO f102_cases
                (id, tenant_id, title, process_number, status, priority, client_uuid,
                 portal_publication_status, portal_published_at, portal_published_by)
            VALUES (%s, %s, %s, 'F1-14-SYNTHETIC-001', 'active', 'high', %s,
                    'published', now(), %s)
            """,
            (SYNTHETIC_CASE, SYNTHETIC_TENANT_A, SYNTHETIC_TITLE, SYNTHETIC_CLIENT, SYNTHETIC_USER),
        )
        conn.execute(
            """
            INSERT INTO f102_case_audit_events
                (
                    id, tenant_id, case_id, actor_user_id, action,
                    before_state, after_state, event_hash
                )
            VALUES (%s, %s, %s, %s, 'case.created', NULL, %s, repeat('f', 64))
            """,
            (
                SYNTHETIC_EVENT,
                SYNTHETIC_TENANT_A,
                SYNTHETIC_CASE,
                SYNTHETIC_USER,
                '{"synthetic": true, "task": "F1-14-OPS"}',
            ),
        )
        conn.execute(
            """
            INSERT INTO f104_portal_access_events
                (id, tenant_id, client_id, grant_id, actor_user_id, action, metadata)
            VALUES (%s, %s, %s, %s, %s, 'portal_access.provisioned',
                    '{"synthetic": true, "task": "F1-14-OPS"}'::jsonb)
            """,
            (
                SYNTHETIC_ACCESS_EVENT,
                SYNTHETIC_TENANT_A,
                SYNTHETIC_CLIENT,
                SYNTHETIC_GRANT,
                SYNTHETIC_USER,
            ),
        )


def _public_tables(database_dsn: str) -> tuple[str, ...]:
    with psycopg.connect(database_dsn) as conn:
        rows = conn.execute(
            """
            SELECT relname
            FROM pg_class
            WHERE relnamespace = 'public'::regnamespace
              AND relkind IN ('r', 'p')
            ORDER BY relname
            """
        ).fetchall()
    return tuple(row[0] for row in rows)


def _rls_catalog(database_dsn: str) -> tuple[tuple[Any, ...], ...]:
    with psycopg.connect(database_dsn) as conn:
        rows = conn.execute(
            """
            SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
            FROM pg_class AS c
            WHERE c.relnamespace = 'public'::regnamespace
              AND c.relkind IN ('r', 'p')
              AND (c.relname LIKE 'f102_%' OR c.relname LIKE 'f103_%' OR c.relname LIKE 'f104_%')
            ORDER BY c.relname
            """
        ).fetchall()
    return tuple(tuple(row) for row in rows)


def _policy_catalog(database_dsn: str) -> tuple[tuple[Any, ...], ...]:
    with psycopg.connect(database_dsn) as conn:
        rows = conn.execute(
            """
            SELECT tablename, policyname, permissive, roles, cmd, qual, with_check
            FROM pg_policies
            WHERE schemaname = 'public'
              AND (tablename LIKE 'f102_%' OR tablename LIKE 'f103_%' OR tablename LIKE 'f104_%')
            ORDER BY tablename, policyname
            """
        ).fetchall()
    return tuple(tuple(row) for row in rows)


def _column_catalog(database_dsn: str) -> tuple[tuple[str, str, str], ...]:
    with psycopg.connect(database_dsn) as conn:
        rows = conn.execute(
            """
            SELECT table_name, column_name, data_type
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND (table_name LIKE 'f102_%' OR table_name LIKE 'f103_%' OR table_name LIKE 'f104_%')
            ORDER BY table_name, ordinal_position
            """
        ).fetchall()
    return tuple(tuple(row) for row in rows)


def _synthetic_snapshot(database_dsn: str) -> tuple[Any, ...]:
    with psycopg.connect(database_dsn) as conn:
        case = conn.execute(
            """
            SELECT tenant_id, title, process_number, client_uuid,
                   portal_publication_status, portal_published_by
            FROM f102_cases WHERE id = %s
            """,
            (SYNTHETIC_CASE,),
        ).fetchone()
        audit = conn.execute(
            """
            SELECT tenant_id, case_id, actor_user_id, action, event_hash
            FROM f102_case_audit_events WHERE id = %s
            """,
            (SYNTHETIC_EVENT,),
        ).fetchone()
        portal_event = conn.execute(
            """
            SELECT tenant_id, client_id, grant_id, actor_user_id, action, metadata
            FROM f104_portal_access_events WHERE id = %s
            """,
            (SYNTHETIC_ACCESS_EVENT,),
        ).fetchone()
    if case is None or audit is None or portal_event is None:
        raise AssertionError("registro sintético ausente antes/depois do restore")
    return (*case, *audit, *portal_event)


def _verify_rls_visibility(database_dsn: str, admin_dsn: str) -> tuple[int, int]:
    """Verifica que as policies restauradas continuam filtrando por tenant.

    O acesso é feito por uma role temporária não-superuser; a role é removida
    junto com seus grants antes do script terminar. Ela não é exportada pelo
    pg_dump e não altera roles persistentes do ambiente.
    """

    role_name = f"dz23_f114_{uuid4().hex[:12]}"
    password = uuid4().hex + "A!"
    role_created = False
    try:
        with psycopg.connect(admin_dsn, autocommit=True) as conn:
            conn.execute(
                sql.SQL("CREATE ROLE {} LOGIN PASSWORD {} NOSUPERUSER NOBYPASSRLS").format(
                    sql.Identifier(role_name), sql.Literal(password)
                )
            )
            role_created = True
        with psycopg.connect(database_dsn, autocommit=True) as conn:
            conn.execute(
                sql.SQL("GRANT USAGE ON SCHEMA public TO {}").format(sql.Identifier(role_name))
            )
            conn.execute(
                sql.SQL("GRANT SELECT ON public.f102_cases TO {}").format(sql.Identifier(role_name))
            )
        role_dsn = make_conninfo(database_dsn, user=role_name, password=password)
        with psycopg.connect(role_dsn) as conn:
            with conn.transaction():
                conn.execute("SELECT set_config('app.tenant_id', %s, true)", (SYNTHETIC_TENANT_A,))
                visible_a = conn.execute("SELECT count(*) FROM public.f102_cases").fetchone()[0]
                conn.execute("SELECT set_config('app.tenant_id', %s, true)", (SYNTHETIC_TENANT_B,))
                visible_b = conn.execute("SELECT count(*) FROM public.f102_cases").fetchone()[0]
        if (visible_a, visible_b) != (1, 0):
            raise AssertionError(
                "RLS restaurado não filtrou o caso sintético por tenant: "
                f"tenant A={visible_a}, tenant B={visible_b}"
            )
        return visible_a, visible_b
    finally:
        if role_created:
            cleanup_errors: list[str] = []
            try:
                with psycopg.connect(database_dsn, autocommit=True) as conn:
                    conn.execute(
                        "SELECT pg_terminate_backend(pid) FROM pg_stat_activity "
                        "WHERE usename = %s AND pid <> pg_backend_pid()",
                        (role_name,),
                    )
                    conn.execute(sql.SQL("DROP OWNED BY {}").format(sql.Identifier(role_name)))
            except Exception as exc:  # pragma: no cover - caminho de falha operacional
                cleanup_errors.append(f"DROP OWNED da role temporária falhou: {exc}")
            try:
                with psycopg.connect(admin_dsn, autocommit=True) as conn:
                    conn.execute(
                        sql.SQL("DROP ROLE IF EXISTS {}").format(sql.Identifier(role_name))
                    )
            except Exception as exc:  # pragma: no cover - caminho de falha operacional
                cleanup_errors.append(f"DROP ROLE temporária falhou: {exc}")
            if cleanup_errors:
                raise RuntimeError("; ".join(cleanup_errors))


def _run_client(
    runner: ClientRunner,
    executable: str,
    args: list[str],
    *,
    stdin: Any = None,
    stdout: Any = None,
    env_vars: dict[str, str] | None = None,
) -> None:
    environment = os.environ.copy()
    if env_vars and not runner.via_container:
        environment.update(env_vars)
    completed = subprocess.run(
        runner.command(executable, *args, env_vars=env_vars),
        check=False,
        stdin=stdin,
        stdout=stdout,
        stderr=subprocess.PIPE,
        text=False,
        env=environment,
    )
    if completed.returncode != 0:
        stderr = completed.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"{executable} falhou com exit code {completed.returncode}: {stderr}")


def _dump_and_restore(
    *,
    runner: ClientRunner,
    dump_executable: str,
    restore_executable: str,
    pg_dsn: str,
    source_database: str,
    restore_database: str,
    dump_path: Path,
    client_env: dict[str, str] | None = None,
) -> None:
    source_dsn = _database_url(pg_dsn, source_database)
    restore_dsn = _database_url(pg_dsn, restore_database)
    dump_args = ["--format=custom", "--no-owner", f"--dbname={source_dsn}"]
    restore_args = [
        "--exit-on-error",
        "--no-owner",
        f"--dbname={restore_dsn}",
    ]
    if runner.via_container:
        with dump_path.open("wb") as output:
            _run_client(runner, dump_executable, dump_args, stdout=output, env_vars=client_env)
        with dump_path.open("rb") as source:
            # Sem argumento de arquivo, pg_restore lê o custom-format de stdin.
            _run_client(runner, restore_executable, restore_args, stdin=source, env_vars=client_env)
    else:
        _run_client(
            runner,
            dump_executable,
            [*dump_args, f"--file={dump_path}"],
            env_vars=client_env,
        )
        _run_client(
            runner,
            restore_executable,
            [*restore_args, str(dump_path)],
            env_vars=client_env,
        )


def _prepare_client_credentials(
    runner: ClientRunner, dsn: str
) -> tuple[str, dict[str, str], str | None]:
    """Retorna DSN sem senha e prepara credencial fora da linha de comando."""

    parsed = conninfo_to_dict(dsn)
    password = parsed.pop("password", None)
    safe_dsn = make_conninfo(**parsed)
    if not password:
        return safe_dsn, {}, None
    if not runner.via_container:
        return safe_dsn, {"PGPASSWORD": password}, None
    if runner.prefix[:2] != ("docker", "exec"):
        raise RuntimeError("cliente em container exige prefixo docker exec para credencial segura")
    pgpass_path = f"/tmp/dz23-f114-{uuid4().hex}.pgpass"
    host = parsed.get("host") or "*"
    port = parsed.get("port") or "*"
    user = parsed.get("user") or "*"
    content = f"{host}:{port}:*:{user}:{password}\n".encode()
    completed = subprocess.run(
        [*runner.prefix, "sh", "-c", f"umask 077; cat > {pgpass_path}"],
        input=content,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        check=False,
    )
    if completed.returncode != 0:
        detail = completed.stderr.decode("utf-8", errors="replace").strip()
        cleanup_error = None
        try:
            _cleanup_client_credentials(runner, pgpass_path)
        except Exception as exc:  # pragma: no cover - caminho de falha operacional
            cleanup_error = str(exc)
        suffix = f"; limpeza também falhou: {cleanup_error}" if cleanup_error else ""
        raise RuntimeError(f"não foi possível preparar o pgpass temporário: {detail}{suffix}")
    return safe_dsn, {"PGPASSFILE": pgpass_path}, pgpass_path


def _cleanup_client_credentials(runner: ClientRunner, pgpass_path: str | None) -> None:
    if not pgpass_path:
        return
    completed = subprocess.run(
        runner.command("rm", "-f", pgpass_path),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        check=False,
    )
    if completed.returncode != 0:
        detail = completed.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"não foi possível remover pgpass temporário: {detail}")


def run(args: argparse.Namespace) -> int:
    if not args.admin_dsn or not args.pg_dsn:
        raise RuntimeError(
            "DSN ausente; defina DZ23_TEST_ADMIN_DATABASE_URL e "
            "DZ23_TEST_DATABASE_URL, ou passe --admin-dsn/--pg-dsn"
        )
    prefix = tuple(shlex.split(args.pg_client_prefix))
    runner = ClientRunner(prefix)
    if not runner.via_container:
        for executable in (args.pg_dump, args.pg_restore):
            if shutil.which(executable) is None:
                raise RuntimeError(
                    f"{executable} não encontrado no PATH; instale o PostgreSQL client "
                    "ou use --pg-client-prefix para um container local"
                )

    token = uuid4().hex[:16]
    source_database = f"dz23_f114_src_{token}"
    restore_database = f"dz23_f114_restore_{token}"
    created: list[str] = []
    print("F1-14-OPS: verificação local de backup/restore PostgreSQL")
    print(f"admin DSN: {_redact_dsn(args.admin_dsn)}")
    print(f"clientes PostgreSQL via container: {'sim' if runner.via_container else 'não'}")
    try:
        source_dsn = _create_database(args.admin_dsn, source_database)
        created.append(source_database)
        restore_dsn = _create_database(args.admin_dsn, restore_database)
        created.append(restore_database)
        _apply_migrations(source_dsn)
        _insert_synthetic_data(source_dsn)

        source_tables = _public_tables(source_dsn)
        source_columns = _column_catalog(source_dsn)
        source_rls = _rls_catalog(source_dsn)
        source_policies = _policy_catalog(source_dsn)
        source_record = _synthetic_snapshot(source_dsn)
        if not source_policies:
            raise AssertionError("nenhuma policy relevante encontrada no banco de origem")
        print(
            f"auditoria origem: {len(source_tables)} tabelas públicas, "
            f"{len(source_rls)} tabelas com prefixo de domínio, {len(source_policies)} policies"
        )

        client_dsn, client_env, pgpass_path = _prepare_client_credentials(runner, args.pg_dsn)
        try:
            with tempfile.TemporaryDirectory(prefix="dz23-f114-") as temporary:
                dump_path = Path(temporary) / "synthetic.dump"
                _dump_and_restore(
                    runner=runner,
                    dump_executable=args.pg_dump,
                    restore_executable=args.pg_restore,
                    pg_dsn=client_dsn,
                    source_database=source_database,
                    restore_database=restore_database,
                    dump_path=dump_path,
                    client_env=client_env,
                )
                if not dump_path.is_file() or dump_path.stat().st_size == 0:
                    raise AssertionError("pg_dump não produziu um arquivo custom-format não vazio")
                print(f"dump custom-format: {dump_path.stat().st_size} bytes")
        finally:
            _cleanup_client_credentials(runner, pgpass_path)

        checks = (
            ("schema/tabelas", source_tables == _public_tables(restore_dsn)),
            ("schema/colunas", source_columns == _column_catalog(restore_dsn)),
            ("RLS habilitado/forçado", source_rls == _rls_catalog(restore_dsn)),
            ("policies relevantes", source_policies == _policy_catalog(restore_dsn)),
            ("registro sintético", source_record == _synthetic_snapshot(restore_dsn)),
        )
        for label, passed in checks:
            if not passed:
                raise AssertionError(f"comparação após restore falhou: {label}")
            print(f"PASS: {label}")

        visible_a, visible_b = _verify_rls_visibility(restore_dsn, args.admin_dsn)
        print(f"PASS: RLS filtrou restore por tenant (A={visible_a}, B={visible_b})")
        print(
            "RESULTADO: PASS — dump/restore local preservou schema, RLS/policies e dados sintéticos"
        )
        print(
            "LIMITE: isso não valida backup, restore, RPO/RTO ou políticas "
            "de um projeto Supabase remoto"
        )
        print("LIMITE: o dump contém somente a base temporária criada por este processo")
        return 0
    finally:
        cleanup_errors: list[str] = []
        for database in reversed(created):
            try:
                _drop_database(args.admin_dsn, database)
            except Exception as exc:  # pragma: no cover - caminho de falha operacional
                cleanup_errors.append(f"{database}: {exc}")
        if cleanup_errors:
            raise RuntimeError(
                "limpeza de bancos temporários falhou; nenhum PASS é válido: "
                + "; ".join(cleanup_errors)
            )


def main() -> int:
    try:
        return run(_parser().parse_args())
    except (AssertionError, OSError, RuntimeError, psycopg.Error) as exc:
        print(f"RESULTADO: BLOCKED/FAIL — {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
