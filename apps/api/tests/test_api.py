from datetime import UTC, datetime, timedelta

import jwt
from fastapi.testclient import TestClient

from dz23_api.config import get_settings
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


def test_mcp_registry_is_filtered_by_scopes_and_never_exposes_tenant_id():
    response = client.get(
        "/api/v1/mcp/ferramentas",
        headers={"Authorization": f"Bearer {token(scopes='casos:read minutas:write')}"},
    )
    assert response.status_code == 200
    tools = response.json()
    assert {item["name"] for item in tools} == {"casos.consultar", "minutas.solicitar_aprovacao"}
    assert all("tenant_id" not in item for item in tools)
    assert all(item["tenant_scoped"] is True for item in tools)


def test_scope_without_permission_returns_empty_registry_not_data_from_other_tenant():
    response = client.get(
        "/api/v1/mcp/ferramentas",
        headers={"Authorization": f"Bearer {token(tenant_id='tenant-b', scopes='auditoria:read')}"},
    )
    assert response.status_code == 200
    assert response.json() == []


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
