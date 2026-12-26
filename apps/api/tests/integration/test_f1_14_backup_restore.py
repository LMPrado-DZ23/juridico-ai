"""Gate automatizado do backup/restore local do F1-14.

O teste reutiliza o verificador executável para que o mesmo fluxo seja usado
manualmente e no CI. Se os clientes PostgreSQL não estiverem instalados, o
teste falha explicitamente: ausência de ``pg_dump`` não é evidência de backup.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

pytestmark = pytest.mark.integration


def test_backup_restore_preserves_schema_rls_policies_and_synthetic_record():
    if not (os.getenv("DZ23_TEST_ADMIN_DATABASE_URL") or os.getenv("DZ23_TEST_DATABASE_URL")):
        pytest.fail("DSN PostgreSQL local não configurada; backup/restore não pode ser verificado")
    if not os.getenv("DZ23_PG_CLIENT_PREFIX") and (
        shutil.which("pg_dump") is None or shutil.which("pg_restore") is None
    ):
        pytest.fail("pg_dump/pg_restore não encontrados; backup/restore não pode ser verificado")

    script = Path(__file__).parents[2] / "scripts" / "verify_backup_restore.py"
    result = subprocess.run(
        [sys.executable, str(script)],
        check=False,
        capture_output=True,
        text=True,
        env=os.environ.copy(),
    )
    assert result.returncode == 0, result.stdout + result.stderr
    assert "RESULTADO: PASS" in result.stdout
    assert "PASS: RLS filtrou restore por tenant" in result.stdout
