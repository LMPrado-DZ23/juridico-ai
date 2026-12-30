"""Aplica migrations aditivas com backup obrigatório e restauração em falha.

Uso controlado:
    uv run --project apps/api python apps/api/scripts/apply_migrations.py \
      --database-url "$DZ23_DATABASE_URL" --backup-dir ./backups

O backup é criado antes da primeira conexão de escrita. Cada migration é
registrada no ledger na mesma transação. Se uma migration falhar depois de uma
outra ter sido confirmada, o dump anterior é restaurado com ``pg_restore``;
nenhum script ``.down.sql`` é executado para desfazer dados.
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

from dz23_api.migration_runner import (
    LEDGER_SQL,
    MigrationValidationError,
    discover_migrations,
    pending_migrations,
)


def _run(command: list[str], *, stdin: bytes | None = None) -> None:
    subprocess.run(command, input=stdin, check=True, capture_output=True)


def _backup(database_url: str, backup_dir: Path, pg_dump: str) -> Path:
    backup_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(UTC).strftime("%Y%m%dT%H%M%SZ")
    path = backup_dir / f"dz23-before-migration-{stamp}.dump"
    _run([pg_dump, "--format=custom", "--no-owner", "--file", str(path), database_url])
    if not path.is_file() or path.stat().st_size == 0:
        raise RuntimeError("pg_dump não produziu um backup não vazio")
    return path


def _restore(database_url: str, backup: Path, pg_restore: str) -> None:
    _run(
        [
            pg_restore,
            "--clean",
            "--if-exists",
            "--no-owner",
            "--exit-on-error",
            "--dbname",
            database_url,
            str(backup),
        ]
    )


def apply(
    database_url: str,
    migrations_dir: Path,
    backup_dir: Path,
    pg_dump: str,
    pg_restore: str,
) -> int:
    migrations = discover_migrations(migrations_dir)
    backup = _backup(database_url, backup_dir, pg_dump)
    changed = False
    try:
        with psycopg.connect(database_url) as connection:
            with connection.cursor() as cursor:
                cursor.execute(LEDGER_SQL)
                cursor.execute("SELECT version FROM dz23_schema_migrations ORDER BY version")
                applied = {int(row[0]) for row in cursor.fetchall()}
                pending = pending_migrations(migrations, applied)
                if not pending:
                    print("PASS: nenhuma migration pendente; backup preservado em", backup)
                    return 0
                for migration in pending:
                    checksum = hashlib.sha256(migration.sql.encode("utf-8")).hexdigest()
                    with connection.transaction():
                        with connection.cursor() as migration_cursor:
                            migration_cursor.execute(migration.sql)
                            migration_cursor.execute(
                                "INSERT INTO dz23_schema_migrations "
                                "(version, name, checksum_sha256) VALUES (%s, %s, %s)",
                                (migration.version, migration.name, checksum),
                            )
                    changed = True
                    print(f"PASS: migration {migration.version:03d}_{migration.name}")
        print("PASS: migrations aplicadas; backup anterior em", backup)
        return 0
    except Exception as exc:
        if changed:
            try:
                _restore(database_url, backup, pg_restore)
                print("RESTORE: backup anterior restaurado após falha", file=sys.stderr)
            except Exception as restore_exc:
                raise RuntimeError(
                    f"migration falhou e a restauração também falhou; preserve o backup {backup}"
                ) from restore_exc
        raise RuntimeError(f"migration falhou; backup preservado em {backup}: {exc}") from exc


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--database-url", default=os.environ.get("DZ23_DATABASE_URL"))
    parser.add_argument(
        "--migrations-dir", type=Path, default=Path(__file__).parents[1] / "migrations"
    )
    parser.add_argument("--backup-dir", type=Path, required=True)
    parser.add_argument("--pg-dump", default="pg_dump")
    parser.add_argument("--pg-restore", default="pg_restore")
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
