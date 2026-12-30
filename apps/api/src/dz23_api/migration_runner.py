"""Descoberta e validação segura das migrations aditivas do DZ23.

O executor de produção está no script ``scripts/apply_migrations.py``. Este
módulo mantém as regras puras e testáveis: uma migration só pode ser aplicada
uma vez, deve ter nome versionado e não pode conter operações destrutivas de
dados ou remoção de estrutura.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path


class MigrationValidationError(ValueError):
    """A coleção de migrations viola as regras do executor."""


@dataclass(frozen=True, slots=True)
class Migration:
    version: int
    name: str
    path: Path
    sql: str


_MIGRATION_NAME = re.compile(r"^(?P<version>\d{3})_(?P<name>[a-z0-9][a-z0-9_]+)\.up\.sql$")
_FORBIDDEN_SQL = re.compile(
    r"\bTRUNCATE\s+(?!ON\b)|\b(?:VACUUM|REINDEX)\b|\bDELETE\s+FROM\b|"
    r"\bDROP\s+(?:TABLE|SCHEMA|DATABASE|SEQUENCE|TYPE|FUNCTION|VIEW|INDEX|"
    r"MATERIALIZED\s+VIEW|FOREIGN\s+TABLE|EXTENSION|ROLE|USER|GROUP|DOMAIN|"
    r"PROCEDURE|ROUTINE|RULE|OWNED)\b|\bALTER\s+TABLE\b[^;]*\bDROP\b|"
    r"\bALTER\s+(?:TYPE|TABLE)\b[^;]*\b(?:RENAME|DROP|DISABLE\s+ROW\s+LEVEL\s+"
    r"SECURITY|NO\s+FORCE\s+ROW\s+LEVEL\s+SECURITY)\b|"
    r"\b(?:REVOKE|COMMIT|ROLLBACK)\b|\bEXECUTE\s+(?!FUNCTION\b|PROCEDURE\b)|"
    r"\bGRANT\b[^;]*\bTO\s+PUBLIC\b|\b(?:SET\s+(?:ROLE|SESSION\s+"
    r"AUTHORIZATION)|BYPASSRLS)\b",
    re.IGNORECASE | re.DOTALL,
)


def validate_migration_sql(sql: str, name: str = "migration") -> None:
    """Recusa operações de dados/estrutura que não são aditivas.

    O repositório já usa ``DROP POLICY IF EXISTS`` e ``DROP TRIGGER IF EXISTS``
    para recriar controles dentro da mesma transação; esses dois comandos não
    são tratados como remoção de dados. SQL dinâmico e comandos de transação
    ficam proibidos. A revisão final ainda deve conferir cada migration real.
    """

    if _FORBIDDEN_SQL.search(sql):
        raise MigrationValidationError(
            f"{name} contém operação destrutiva; crie uma decisão e uma fatia própria "
            "antes de alterar dados/estrutura"
        )


def discover_migrations(directory: Path) -> tuple[Migration, ...]:
    """Carrega somente ``NNN_nome.up.sql`` em ordem numérica."""

    if not directory.is_dir():
        raise MigrationValidationError(f"diretório de migrations ausente: {directory}")

    migrations: list[Migration] = []
    for path in sorted(directory.iterdir()):
        if not path.is_file() or not path.name.endswith(".up.sql"):
            continue
        match = _MIGRATION_NAME.fullmatch(path.name)
        if not match:
            raise MigrationValidationError(f"nome de migration inválido: {path.name}")
        sql = path.read_text(encoding="utf-8")
        migrations.append(
            Migration(
                version=int(match.group("version")),
                name=match.group("name"),
                path=path,
                sql=sql,
            )
        )

    versions = [migration.version for migration in migrations]
    if not migrations:
        raise MigrationValidationError("nenhuma migration .up.sql encontrada")
    if len(versions) != len(set(versions)):
        raise MigrationValidationError("versões de migration duplicadas")
    expected_versions = list(range(versions[0], versions[-1] + 1))
    if versions != expected_versions:
        raise MigrationValidationError("lacuna na sequência de versões de migration")
    for migration in migrations:
        validate_migration_sql(migration.sql, migration.path.name)
    return tuple(sorted(migrations, key=lambda item: item.version))


def pending_migrations(
    migrations: tuple[Migration, ...], applied_versions: set[int]
) -> tuple[Migration, ...]:
    """Retorna somente migrations não registradas, sem permitir saltos."""

    unknown = applied_versions.difference({migration.version for migration in migrations})
    if unknown:
        raise MigrationValidationError(
            "ledger contém versões que não existem no pacote: "
            + ", ".join(str(version) for version in sorted(unknown))
        )
    pending = tuple(
        migration for migration in migrations if migration.version not in applied_versions
    )
    if not pending:
        return ()
    expected = migrations[0].version if not applied_versions else max(applied_versions) + 1
    expected_applied = set(range(migrations[0].version, expected))
    if applied_versions != expected_applied or pending[0].version != expected:
        raise MigrationValidationError(
            f"lacuna de migration: esperada {expected:03d}, encontrada {pending[0].version:03d}"
        )
    return pending


LEDGER_SQL = """
CREATE TABLE IF NOT EXISTS public.dz23_schema_migrations (
    version integer PRIMARY KEY CHECK (version > 0),
    name text NOT NULL,
    checksum_sha256 text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT now()
)
""".strip()
