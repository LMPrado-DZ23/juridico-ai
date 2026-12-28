import secrets
import tempfile
from pathlib import Path

import pytest
from pydantic import ValidationError

from dz23_api.config import Settings


def settings(root: str) -> Settings:
    return Settings(
        auth_mode="hmac",
        jwt_secret=secrets.token_urlsafe(32),
        jwt_issuer="https://issuer.test",
        jwt_audience="juridico-ai-api",
        upload_storage_root=root,
    )


@pytest.mark.parametrize("root", ["", "   ", "dados-relativos"])
def test_rejects_missing_or_relative_root(root: str) -> None:
    with pytest.raises(ValidationError, match="DZ23_UPLOAD_STORAGE_ROOT"):
        settings(root)


@pytest.mark.parametrize("suffix", ["", "dz23-autos", "subpasta/../dz23-autos"])
def test_rejects_resolved_temporary_root(suffix: str) -> None:
    root = Path(tempfile.gettempdir()) / suffix
    with pytest.raises(ValidationError, match="pasta temporária"):
        settings(str(root))


def test_preserves_existing_file_in_persistent_root() -> None:
    workspace = Path(__file__).resolve().parents[3]
    with tempfile.TemporaryDirectory(prefix="dz23-pc02-", dir=workspace) as pasta:
        root = Path(pasta)
        arquivo = root / "auto-sintetico.pdf"
        arquivo.write_bytes(b"conteudo sintetico")
        configuracao = settings(str(root / "subpasta" / ".."))
        assert configuracao.upload_root == root.resolve()
        assert arquivo.read_bytes() == b"conteudo sintetico"
        assert list(root.iterdir()) == [arquivo]
