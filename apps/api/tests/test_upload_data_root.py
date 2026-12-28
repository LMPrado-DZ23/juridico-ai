import sys
from pathlib import Path

import pytest
from pydantic import ValidationError

from dz23_api.config import Settings, get_settings


def test_startup_requires_a_data_directory(monkeypatch: pytest.MonkeyPatch) -> None:
    from dz23_api.main import create_app

    monkeypatch.setenv("DZ23_ENVIRONMENT", "production")
    monkeypatch.delenv("DZ23_UPLOAD_STORAGE_ROOT", raising=False)
    get_settings.cache_clear()
    try:
        with pytest.raises(ValidationError, match="pasta de dados do programa"):
            create_app()
    finally:
        get_settings.cache_clear()


@pytest.mark.parametrize("root", ["", "  ", "dados/relativos"])
def test_non_test_configuration_rejects_missing_or_relative_root(root: str) -> None:
    with pytest.raises(ValidationError, match="DZ23_UPLOAD_STORAGE_ROOT"):
        Settings(environment="production", upload_storage_root=root)


def test_temporary_directory_is_rejected_without_touching_existing_files(tmp_path: Path) -> None:
    existing = tmp_path / "auto-existente.pdf"
    existing.write_bytes(b"conteudo sintetico")
    with pytest.raises(ValidationError, match="pasta temporária"):
        Settings(environment="development", upload_storage_root=str(tmp_path / "dados"))
    assert existing.read_bytes() == b"conteudo sintetico"
    assert not (tmp_path / "dados").exists()


def test_persistent_absolute_path_is_preserved() -> None:
    root = Path(Path.home().anchor) / "ProgramData" if sys.platform == "win32" else Path("/opt")
    root = root / "dz23-dados-teste"
    settings = Settings(environment="production", upload_storage_root=str(root))
    assert settings.upload_root == root


@pytest.mark.skipif(not sys.platform.startswith("linux"), reason="diretório específico do Linux")
def test_linux_shared_memory_is_rejected() -> None:
    with pytest.raises(ValidationError, match="pasta temporária"):
        Settings(environment="production", upload_storage_root="/dev/shm/dz23")


def test_test_environment_allows_temporary_storage(tmp_path: Path) -> None:
    settings = Settings(environment="test", upload_storage_root=str(tmp_path))
    assert settings.upload_root == tmp_path
