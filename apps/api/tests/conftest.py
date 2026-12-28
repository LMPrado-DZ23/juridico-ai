import atexit
import os
import tempfile
from pathlib import Path

import pytest

# A pasta sintética fica no workspace autorizado, fora do temporário do sistema.
_workspace = Path(__file__).resolve().parents[3]
_raiz_testes = tempfile.TemporaryDirectory(prefix="dz23-testes-", dir=_workspace)
_raiz_anterior = os.environ.get("DZ23_UPLOAD_STORAGE_ROOT")


def _encerrar_raiz_testes() -> None:
    if _raiz_anterior is None:
        os.environ.pop("DZ23_UPLOAD_STORAGE_ROOT", None)
    else:
        os.environ["DZ23_UPLOAD_STORAGE_ROOT"] = _raiz_anterior
    _raiz_testes.cleanup()


atexit.register(_encerrar_raiz_testes)
os.environ["DZ23_UPLOAD_STORAGE_ROOT"] = _raiz_testes.name
os.environ.setdefault("DZ23_JWT_SECRET", "test-secret-that-is-long-enough-123456")
os.environ.setdefault("DZ23_JWT_ISSUER", "https://issuer.test")
os.environ.setdefault("DZ23_JWT_AUDIENCE", "juridico-ai-api")
os.environ.setdefault("DZ23_AUTH_MODE", "hmac")


@pytest.fixture
def jwt_settings():
    from dz23_api.config import get_settings

    get_settings.cache_clear()
    return get_settings()
