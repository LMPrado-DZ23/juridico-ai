from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from uuid import UUID

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient
from pydantic import ValidationError
from starlette.requests import Request

import dz23_api.main as main_module
from dz23_api import auth
from dz23_api.config import Settings, get_settings
from dz23_api.main import app


def token(*, tenant_id: str = "tenant-a", scopes: str = "casos:read") -> str:
    settings = get_settings()
    now = datetime.now(UTC)
    return jwt.encode(
        {
            "sub": "user-1",
            "tenant_id": tenant_id,
            "scope": scopes,
            "iss": settings.jwt_issuer,
            "aud": settings.jwt_audience,
            "iat": now,
            "exp": now + timedelta(minutes=5),
        },
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


client = TestClient(app)


def test_health_is_public_and_has_no_identity_claims():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "api"}


def test_bearer_responses_are_marked_private_and_not_cacheable():
    response = client.get("/health", headers={"Authorization": "Bearer synthetic-test-token"})
    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "private, no-store"
    assert response.headers["Vary"] == "Authorization, Cookie"


def test_authenticated_identity_is_derived_from_signed_token_not_request_payload():
    response = client.get(
        "/api/v1/mcp/identidade?tenant_id=tenant-b",
        headers={
            "Authorization": f"Bearer {token(tenant_id='tenant-a')}",
            "X-Request-ID": "req-test",
        },
    )
    assert response.status_code == 200
    assert response.json() == {"subject": "user-1", "tenant_scoped": True, "scopes": ["casos:read"]}
    assert response.headers["X-Request-ID"] == "req-test"


def test_missing_bearer_is_problem_json():
    response = client.get("/api/v1/mcp/identidade")
    assert response.status_code == 401
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["code"] == "authentication_required"
    assert response.json()["request_id"]


def test_invalid_signature_is_rejected():
    response = client.get(
        "/api/v1/mcp/identidade",
        headers={"Authorization": f"Bearer {token()}-tampered"},
    )
    assert response.status_code == 401
    assert response.json()["code"] == "authentication_required"


def test_mcp_registry_function_is_filtered_by_scopes_and_never_exposes_tenant_id():
    from dz23_api.mcp import tools_for_scopes

    tools = tools_for_scopes(frozenset({"casos:read", "casos:write"}))
    assert {item["name"] for item in tools} == {"consultar_processo", "atualizar_processo"}
    assert all("tenant_id" not in item for item in tools)
    assert all(item["tenantScoped"] is True for item in tools)


def test_scope_without_permission_returns_empty_registry_not_data_from_other_tenant():
    from dz23_api.mcp import tools_for_scopes

    assert tools_for_scopes(frozenset({"auditoria:read"})) == []


def test_cors_origins_are_an_explicit_trimmed_allowlist():
    settings = Settings(
        jwt_secret="segredo-local-com-mais-de-32-caracteres",
        jwt_issuer="https://issuer.example",
        jwt_audience="juridico-ai-api",
        auth_mode="hmac",
        cors_allowed_origins=" http://127.0.0.1:3000,https://app.example ",
    )
    assert settings.cors_origins == ["http://127.0.0.1:3000", "https://app.example"]


def test_cors_allows_multipart_put_and_idempotency_key_only_for_allowlisted_origin(monkeypatch):
    settings = Settings(
        jwt_secret="segredo-local-com-mais-de-32-caracteres",
        jwt_issuer="https://issuer.example",
        jwt_audience="juridico-ai-api",
        auth_mode="hmac",
        cors_allowed_origins="https://app.example",
    )
    monkeypatch.setattr(main_module, "get_settings", lambda: settings)
    cors_client = TestClient(main_module.create_app())

    response = cors_client.options(
        "/api/v1/uploads/00000000-0000-0000-0000-000000000000/parts/1",
        headers={
            "Origin": "https://app.example",
            "Access-Control-Request-Method": "PUT",
            "Access-Control-Request-Headers": (
                "authorization,content-type,idempotency-key,x-expected-company-id"
            ),
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "https://app.example"
    allowed_headers = response.headers["access-control-allow-headers"].lower()
    assert "idempotency-key" in allowed_headers
    assert "authorization" in allowed_headers
    assert "x-expected-company-id" in allowed_headers

    denied = cors_client.options(
        "/api/v1/casos",
        headers={
            "Origin": "https://other.example",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization,x-expected-company-id",
        },
    )
    assert denied.status_code == 400
    assert "access-control-allow-origin" not in denied.headers


def test_company_precondition_accepts_only_the_resolved_company():
    from dz23_api.errors import ProblemHTTPError
    from dz23_api.tenant_context import _check_expected_company

    company = UUID("00000000-0000-4000-8000-000000000001")

    def request(values: list[str]) -> Request:
        return Request(
            {
                "type": "http",
                "headers": [(b"x-expected-company-id", value.encode()) for value in values],
            }
        )

    _check_expected_company(request([]), company)
    _check_expected_company(request([str(company)]), company)
    for values, status in [
        (["invalid"], 400),
        ([str(company), str(company)], 400),
        (["00000000-0000-4000-8000-000000000002"], 409),
    ]:
        with pytest.raises(ProblemHTTPError) as error:
            _check_expected_company(request(values), company)
        assert error.value.response.status_code == status


def test_wrong_issuer_is_rejected():
    settings = get_settings()
    now = datetime.now(UTC)
    bad_token = jwt.encode(
        {
            "sub": "user-1",
            "tenant_id": "tenant-a",
            "scope": "casos:read",
            "iss": "wrong",
            "aud": settings.jwt_audience,
            "exp": now + timedelta(minutes=5),
        },
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    response = client.get(
        "/api/v1/mcp/identidade",
        headers={"Authorization": f"Bearer {bad_token}"},
    )
    assert response.status_code == 401


def test_oidc_settings_require_jwks_url():
    with pytest.raises(ValidationError, match="DZ23_JWT_JWKS_URL"):
        Settings(
            jwt_secret="segredo-local-com-mais-de-32-caracteres",
            jwt_issuer="https://issuer.example",
            jwt_audience="juridico-ai-api",
            auth_mode="oidc",
        )

    settings = Settings(
        jwt_secret="segredo-local-com-mais-de-32-caracteres",
        jwt_issuer="https://issuer.example",
        jwt_audience="juridico-ai-api",
        auth_mode="oidc",
        jwt_jwks_url="https://issuer.example/.well-known/jwks.json",
    )
    assert settings.oidc_algorithm == "RS256"

    with pytest.raises(ValidationError, match="HTTPS"):
        Settings(
            jwt_secret=None,
            jwt_issuer="http://issuer.example",
            jwt_audience="juridico-ai-api",
            auth_mode="oidc",
            jwt_jwks_url="http://issuer.example/.well-known/jwks.json",
        )


def oidc_settings():
    return Settings(
        jwt_secret=None,
        jwt_issuer="https://issuer.example",
        jwt_audience="juridico-ai-api",
        auth_mode="oidc",
        jwt_jwks_url="https://issuer.example/.well-known/jwks.json",
    )


def oidc_token(private_key, settings, **overrides):
    now = datetime.now(UTC)
    claims = {
        "sub": "oidc-user",
        "scope": "casos:read",
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "iat": now,
        "exp": now + timedelta(minutes=5),
    }
    claims.update(overrides)
    return jwt.encode(claims, private_key, algorithm="RS256", headers={"kid": "synthetic-key"})


def install_synthetic_jwks(monkeypatch, public_key):
    class FakeJWKClient:
        def __init__(self, url: str, **kwargs: object):
            assert url == "https://issuer.example/.well-known/jwks.json"
            assert kwargs == {"cache_jwk_set": True, "lifespan": 300, "timeout": 5}

        def get_signing_key_from_jwt(self, token: str):
            return SimpleNamespace(key=public_key)

    monkeypatch.setattr(auth.jwt, "PyJWKClient", FakeJWKClient)
    auth._jwks_client.cache_clear()


def test_oidc_route_accepts_valid_rsa_signature(monkeypatch):
    settings = oidc_settings()
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    install_synthetic_jwks(monkeypatch, private_key.public_key())
    app.dependency_overrides[get_settings] = lambda: settings

    try:
        response = client.get(
            "/api/v1/mcp/identidade",
            headers={"Authorization": f"Bearer {oidc_token(private_key, settings)}"},
        )
    finally:
        app.dependency_overrides.clear()
        auth._jwks_client.cache_clear()

    assert response.status_code == 200
    assert response.json() == {
        "subject": "oidc-user",
        "tenant_scoped": True,
        "scopes": ["casos:read"],
    }


def test_oidc_jwks_client_is_reused_for_the_same_url(monkeypatch):
    created = []

    class FakeJWKClient:
        def __init__(self, url: str, **kwargs: object):
            created.append((url, kwargs))

    monkeypatch.setattr(auth.jwt, "PyJWKClient", FakeJWKClient)
    auth._jwks_client.cache_clear()
    first = auth._jwks_client("https://issuer.example/.well-known/jwks.json")
    second = auth._jwks_client("https://issuer.example/.well-known/jwks.json")
    auth._jwks_client.cache_clear()

    assert first is second
    assert len(created) == 1


def test_oidc_route_rejects_hmac_and_invalid_claims(monkeypatch):
    settings = oidc_settings()
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    install_synthetic_jwks(monkeypatch, private_key.public_key())
    app.dependency_overrides[get_settings] = lambda: settings
    invalid_claims = [
        {"iss": "https://wrong.example"},
        {"aud": "wrong-audience"},
        {"sub": None},
        {"exp": datetime.now(UTC) - timedelta(minutes=1)},
    ]

    try:
        for overrides in invalid_claims:
            response = client.get(
                "/api/v1/mcp/identidade",
                headers={
                    "Authorization": f"Bearer {oidc_token(private_key, settings, **overrides)}"
                },
            )
            assert response.status_code == 401
            assert response.headers["content-type"].startswith("application/problem+json")

        hmac_token = jwt.encode(
            {
                "sub": "oidc-user",
                "iss": settings.jwt_issuer,
                "aud": settings.jwt_audience,
                "exp": datetime.now(UTC) + timedelta(minutes=5),
            },
            "hmac-secret-that-is-long-enough-123456",
            algorithm="HS256",
        )
        response = client.get(
            "/api/v1/mcp/identidade",
            headers={"Authorization": f"Bearer {hmac_token}"},
        )
    finally:
        app.dependency_overrides.clear()
        auth._jwks_client.cache_clear()

    assert response.status_code == 401
    assert "issuer.example" not in response.text


def test_oidc_route_fails_closed_when_jwks_is_unavailable(monkeypatch):
    settings = oidc_settings()

    class UnavailableJWKClient:
        def __init__(self, *_args, **_kwargs):
            raise jwt.PyJWKClientError("synthetic provider unavailable")

    monkeypatch.setattr(auth.jwt, "PyJWKClient", UnavailableJWKClient)
    auth._jwks_client.cache_clear()
    app.dependency_overrides[get_settings] = lambda: settings

    try:
        response = client.get(
            "/api/v1/mcp/identidade",
            headers={"Authorization": "Bearer synthetic-token"},
        )
    finally:
        app.dependency_overrides.clear()
        auth._jwks_client.cache_clear()

    assert response.status_code == 401
    assert response.json()["detail"] == "A credencial não pôde ser validada."


def test_oidc_mode_uses_jwks_and_never_falls_back_to_hmac(monkeypatch):
    settings = get_settings().model_copy(
        update={
            "auth_mode": "oidc",
            "jwt_jwks_url": "https://issuer.example/.well-known/jwks.json",
            "oidc_algorithm": "RS256",
        }
    )
    captured: dict[str, object] = {}

    class FakeJWKClient:
        def __init__(self, url: str, **kwargs: object):
            captured["url"] = url
            captured["kwargs"] = kwargs

        def get_signing_key_from_jwt(self, token: str):
            captured["token"] = token
            return SimpleNamespace(key="jwks-public-key")

    claims = {
        "sub": "oidc-user",
        "scope": "casos:read",
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "exp": datetime.now(UTC) + timedelta(minutes=5),
    }

    def fake_decode(token: str, key: object, **kwargs: object):
        captured["decode_token"] = token
        captured["decode_key"] = key
        captured["decode_kwargs"] = kwargs
        return claims

    monkeypatch.setattr(auth.jwt, "PyJWKClient", FakeJWKClient)
    monkeypatch.setattr(auth.jwt, "decode", fake_decode)

    principal = auth._decode_principal(
        request=None,  # type: ignore[arg-type]
        credentials=SimpleNamespace(scheme="Bearer", credentials="oidc-token"),
        settings=settings,
    )

    assert principal.subject == "oidc-user"
    assert principal.tenant_id is None
    assert principal.scopes == frozenset({"casos:read"})
    assert captured["url"] == "https://issuer.example/.well-known/jwks.json"
    assert captured["decode_key"] == "jwks-public-key"
    assert captured["decode_kwargs"]["algorithms"] == ["RS256"]  # type: ignore[index]
