"""Aplica migrations aditivas com backup obrigatório e rollback transacional.

Uso controlado:
    uv run --project apps/api python apps/api/scripts/apply_migrations.py \
    DZ23_DATABASE_URL='postgresql://...' uv run --project apps/api \
      python apps/api/scripts/apply_migrations.py --backup-dir ./backups

O backup é criado antes da primeira conexão de escrita. Todas as migrations
pendentes e seus registros no ledger são confirmados numa única transação. Se
uma migration falhar, o PostgreSQL faz rollback e o dump anterior fica
preservado para recuperação operacional; nenhum script ``.down.sql`` é
executado e o programa não usa ``pg_restore --clean`` no banco em uso.
"""

from __future__ import annotations

import argparse
import hashlib
import os
import subprocess
import sys
from datetime import UTC, datetime
from pathlib import Path

import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.pq import TransactionStatus

from dz23_api.migration_runner import (
    LEDGER_SQL,
    MigrationValidationError,
    discover_migrations,
    pending_migrations,
)


def _client_env(database_url: str) -> tuple[dict[str, str], str]:
    """Passa a senha por ambiente; nunca inclui a URL completa no processo."""

    info = conninfo_to_dict(database_url)
    env = {key: value for key, value in os.environ.items() if not key.startswith("PG")}
    if info.get("password") is not None:
        env["PGPASSWORD"] = str(info["password"])
    safe_info = {key: value for key, value in info.items() if key != "password"}
    safe_conninfo = psycopg.conninfo.make_conninfo(**safe_info)
    env.pop("DATABASE_URL", None)
    env.pop("DZ23_DATABASE_URL", None)
    return env, safe_conninfo


def _run(command: list[str], *, env: dict[str, str]) -> None:
    try:
        subprocess.run(command, check=True, capture_output=True, env=env)
    except (FileNotFoundError, subprocess.CalledProcessError) as exc:
        tool = Path(command[0]).name
        raise RuntimeError(f"{tool} falhou; consulte o log operacional protegido") from exc


def _backup(database_url: str, backup_dir: Path, pg_dump: str, pg_restore: str) -> Path:
    backup_dir.mkdir(parents=True, exist_ok=True)
    os.chmod(backup_dir, 0o700)
    stamp = datetime.now(UTC).strftime("%Y%m%dT%H%M%S%fZ")
    path = backup_dir / f"dz23-before-migration-{stamp}.dump"
    env, safe_conninfo = _client_env(database_url)
    _run(
        [pg_dump, "--format=custom", "--no-owner", "--file", str(path), "--dbname", safe_conninfo],
        env=env,
    )
    if not path.is_file() or path.stat().st_size == 0:
        raise RuntimeError("pg_dump não produziu um backup não vazio")
    _run([pg_restore, "--list", str(path)], env=env)
    os.chmod(path, 0o600)
    return path


def apply(
    database_url: str,
    migrations_dir: Path,
    backup_dir: Path,
    pg_dump: str,
    pg_restore: str,
) -> int:
    migrations = discover_migrations(migrations_dir)
    try:
        backup = _backup(database_url, backup_dir, pg_dump, pg_restore)
    except Exception as exc:
        raise RuntimeError("backup obrigatório falhou; nenhuma migration foi executada") from exc
    try:
        applied_names: dict[int, tuple[str, str]] = {}
        applied_migrations: list[int] = []
        with psycopg.connect(database_url, autocommit=True) as connection:
            with connection.transaction():
                with connection.cursor() as cursor:
                    cursor.execute(
                        "SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))",
                        ("dz23_schema_migrations",),
                    )
                    cursor.execute("SET LOCAL lock_timeout = '30s'")
                    cursor.execute("SET LOCAL statement_timeout = '10min'")
                    cursor.execute(
                        "SELECT to_regclass('public.dz23_schema_migrations'), "
                        "to_regclass('public.f102_tenants')"
                    )
                    ledger_exists, known_schema_exists = cursor.fetchone()
                    if ledger_exists is None and known_schema_exists is not None:
                        raise MigrationValidationError(
                            "banco existente sem ledger; baseline explícito é obrigatório"
                        )
                    cursor.execute(LEDGER_SQL)
                    cursor.execute(
                        "SELECT version, name, checksum_sha256 "
                        "FROM public.dz23_schema_migrations ORDER BY version"
                    )
                    rows = cursor.fetchall()
                    applied_names = {
                        int(version): (str(name), str(checksum))
                        for version, name, checksum in rows
                    }
                    applied = set(applied_names)
                    for migration in migrations:
                        if migration.version not in applied:
                            continue
                        checksum = hashlib.sha256(migration.sql.encode("utf-8")).hexdigest()
                        if applied_names[migration.version] != (migration.name, checksum):
                            raise MigrationValidationError(
                                f"ledger divergente na migration {migration.version:03d}"
                            )
                    pending = pending_migrations(migrations, applied)
                    for migration in pending:
                        checksum = hashlib.sha256(migration.sql.encode("utf-8")).hexdigest()
                        cursor.execute(migration.sql)
                        if connection.info.transaction_status is not TransactionStatus.INTRANS:
                            raise MigrationValidationError(
                                f"migration {migration.version:03d} encerrou a transação"
                            )
                        cursor.execute(
                            "INSERT INTO public.dz23_schema_migrations "
                            "(version, name, checksum_sha256) VALUES (%s, %s, %s)",
                            (migration.version, migration.name, checksum),
                        )
                        applied_migrations.append(migration.version)
        if not applied_migrations:
            print("PASS: nenhuma migration pendente; backup validado em", backup)
            return 0
        print(
            "PASS: migrations confirmadas atomicamente: "
            + ", ".join(f"{version:03d}" for version in applied_migrations)
            + f"; backup anterior em {backup}"
        )
        return 0
    except Exception as exc:
        raise RuntimeError(
            f"migration não concluída; resultado transacional deve ser conferido; "
            f"backup preservado em {backup}: {exc}"
        ) from exc


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--database-url", default=os.environ.get("DZ23_DATABASE_URL"))
    parser.add_argument(
        "--migrations-dir", type=Path, default=Path(__file__).parents[1] / "migrations"
    )
    parser.add_argument("--backup-dir", type=Path, required=True)
    parser.add_argument("--pg-dump", default="pg_dump")
    parser.add_argument("--pg-restore", default="pg_restore", help=argparse.SUPPRESS)
    args = parser.parse_args()
    if not args.database_url:
        parser.error("--database-url ou DZ23_DATABASE_URL é obrigatório")
    try:
        return apply(
            args.database_url,
            args.migrations_dir,
            args.backup_dir,
            args.pg_dump,
            args.pg_restore,
        )
    except (MigrationValidationError, RuntimeError, psycopg.Error) as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
