import time
from types import SimpleNamespace
from uuid import uuid4

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError

from dz23_api import auth
from dz23_api.config import Settings, get_settings
from dz23_api.errors import ProblemHTTPError, problem_exception_handler
from dz23_api.step_up import RecentTotpPrincipal


def passkey_settings(**overrides):
    values = {
        "auth_mode": "oidc",
        "jwt_issuer": "https://issuer.example/auth/v1",
        "jwt_audience": "authenticated",
        "jwt_jwks_url": "https://issuer.example/auth/v1/.well-known/jwks.json",
        "supabase_passkeys_enabled": True,
        "passkey_rp_id": "example.com",
        "passkey_origins": "https://app.example.com",
    }
    return Settings(**(values | overrides))


@pytest.fixture
def step_up_client(monkeypatch):
    settings = passkey_settings()
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    monkeypatch.setattr(
        auth,
        "_jwks_client",
        lambda _: SimpleNamespace(
            get_signing_key_from_jwt=lambda _: SimpleNamespace(key=key.public_key())
        ),
    )
    app = FastAPI()
    app.dependency_overrides[get_settings] = lambda: settings
    app.add_exception_handler(auth._PrincipalHTTPError, auth.principal_exception_handler)
    app.add_exception_handler(ProblemHTTPError, problem_exception_handler)

    @app.get("/teste")
    def endpoint(principal: RecentTotpPrincipal):
        return {"subject": principal.subject}

    def signed_claims(**changes):
        now = int(time.time())
        claims = {
            "sub": str(uuid4()),
            "session_id": str(uuid4()),
            "iss": settings.jwt_issuer,
            "aud": settings.jwt_audience,
            "exp": now + 600,
            "iat": now,
            "role": "authenticated",
            "is_anonymous": False,
            "aal": "aal2",
            "amr": [{"method": "totp", "timestamp": now}],
        }
        return jwt.encode(claims | changes, key, algorithm="RS256")

    with TestClient(app) as client:
        yield client, signed_claims


def test_recent_signed_totp_is_accepted(step_up_client):
    client, sign = step_up_client
    response = client.get("/teste", headers={"Authorization": f"Bearer {sign()}"})
    assert response.status_code == 200


@pytest.mark.parametrize(
    "changes",
    [
        {"aal": "aal1"},
        {"role": "service_role"},
        {"is_anonymous": True},
        {"session_id": "invalid"},
        {"amr": []},
        {"amr": [{"method": "passkey", "timestamp": 1}]},
        {"amr": [{"method": "recovery", "timestamp": 1}]},
        {"amr": [{"method": "totp", "timestamp": True}]},
        {"amr": [{"method": "totp", "timestamp": "123"}]},
        {"amr": [{"method": "totp"}]},
        {"amr": [{"method": "totp", "timestamp": 1}]},
        {"amr": [{"method": "totp", "timestamp": 4_000_000_000}]},
        {"amr": [{"method": "passkey", "timestamp": 4_000_000_000}]},
        {"amr": [{"method": "totp", "timestamp": 1}, {"method": "recovery", "timestamp": 2}]},
    ],
)
def test_step_up_denies_missing_stale_or_untrusted_evidence(step_up_client, changes):
    client, sign = step_up_client
    response = client.get("/teste", headers={"Authorization": f"Bearer {sign(**changes)}"})
    assert response.status_code == 403
    assert response.json()["code"] == "recent_mfa_required"


def test_step_up_requires_valid_signature_and_issuer(step_up_client):
    client, sign = step_up_client
    for token in (sign() + "tampered", sign(iss="https://other.example"), sign(aud="other")):
        response = client.get("/teste", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 401
    assert client.get("/teste").status_code == 401


def test_refresh_does_not_renew_totp(step_up_client):
    client, sign = step_up_client
    now = int(time.time())
    token = sign(
        amr=[
            {"method": "token_refresh", "timestamp": now},
            {"method": "totp", "timestamp": now - 301},
        ]
    )
    response = client.get("/teste", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 403


@pytest.mark.parametrize(
    "overrides",
    [
        {"passkey_rp_id": "https://example.com"},
        {"passkey_rp_id": "com"},
        {"passkey_origins": "https://example.com.evil.test"},
        {"passkey_origins": "http://app.example.com"},
        {"passkey_origins": "https://user@app.example.com"},
        {"passkey_origins": "https://app.example.com/path"},
        {"passkey_origins": "https://app.example.com?x=1"},
        {"passkey_origins": "https://app.example.com,https://app.example.com"},
        {"passkey_origins": ""},
        {"auth_mode": "hmac", "jwt_secret": "synthetic-secret-12345678901234567890"},
    ],
)
def test_invalid_passkey_configuration_fails_closed(overrides):
    with pytest.raises(ValidationError):
        passkey_settings(**overrides)


def test_local_loopback_and_disabled_defaults():
    assert passkey_settings(passkey_rp_id="localhost", passkey_origins="http://localhost:3000")
    with pytest.raises(ValidationError):
        passkey_settings(supabase_passkeys_enabled=False)
