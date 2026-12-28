import os

import pytest

os.environ.setdefault("DZ23_JWT_SECRET", "test-secret-that-is-long-enough-123456")
os.environ.setdefault("DZ23_JWT_ISSUER", "https://issuer.test")
os.environ.setdefault("DZ23_JWT_AUDIENCE", "juridico-ai-api")
os.environ.setdefault("DZ23_AUTH_MODE", "hmac")
os.environ.setdefault("DZ23_ENVIRONMENT", "test")


@pytest.fixture
def jwt_settings():
    from dz23_api.config import get_settings

    get_settings.cache_clear()
    return get_settings()
