from pathlib import Path

import pytest

from dz23_api.migration_runner import (
    MigrationValidationError,
    discover_migrations,
    pending_migrations,
    validate_migration_sql,
)


def _write(directory: Path, name: str, sql: str) -> None:
    (directory / name).write_text(sql, encoding="utf-8")


def test_discover_orders_and_ignores_down_files(tmp_path: Path):
    _write(tmp_path, "002_second.up.sql", "CREATE TABLE second (id integer);")
    _write(tmp_path, "001_first.up.sql", "CREATE TABLE first (id integer);")
    _write(tmp_path, "001_first.down.sql", "DROP TABLE first;")

    migrations = discover_migrations(tmp_path)

    assert [item.version for item in migrations] == [1, 2]
    assert pending_migrations(migrations, set()) == migrations


def test_rejects_destructive_data_or_schema_operation(tmp_path: Path):
    _write(tmp_path, "001_bad.up.sql", "DELETE FROM f102_cases;")

    with pytest.raises(MigrationValidationError, match="operação destrutiva"):
        discover_migrations(tmp_path)


@pytest.mark.parametrize(
    "sql",
    [
        "TRUNCATE f102_cases;",
        "ALTER TABLE f102_cases DROP tenant_id;",
        "DO $$ BEGIN EXECUTE 'DROP TABLE f102_cases'; END $$;",
        "COMMIT;",
    ],
)
def test_rejects_destructive_variants(sql: str):
    with pytest.raises(MigrationValidationError, match="operação destrutiva"):
        validate_migration_sql(sql)


def test_rejects_invalid_filename_and_duplicate_version(tmp_path: Path):
    _write(tmp_path, "1_wrong.up.sql", "CREATE TABLE ok (id integer);")
    with pytest.raises(MigrationValidationError, match="nome de migration inválido"):
        discover_migrations(tmp_path)

    (tmp_path / "1_wrong.up.sql").unlink()
    _write(tmp_path, "001_first.up.sql", "CREATE TABLE first (id integer);")
    _write(tmp_path, "001_other.up.sql", "CREATE TABLE other (id integer);")
    with pytest.raises(MigrationValidationError, match="versões de migration duplicadas"):
        discover_migrations(tmp_path)


def test_rejects_ledger_versions_not_in_package_and_gaps(tmp_path: Path):
    _write(tmp_path, "001_first.up.sql", "CREATE TABLE first (id integer);")
    _write(tmp_path, "002_second.up.sql", "CREATE TABLE second (id integer);")
    _write(tmp_path, "003_third.up.sql", "CREATE TABLE third (id integer);")
    migrations = discover_migrations(tmp_path)

    with pytest.raises(MigrationValidationError, match="versões que não existem"):
        pending_migrations(migrations, {4})
    with pytest.raises(MigrationValidationError, match="lacuna"):
        pending_migrations(migrations, {1, 3})
