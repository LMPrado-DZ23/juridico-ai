from uuid import UUID

from fastapi.testclient import TestClient

from dz23_api.main import create_app
from dz23_api.tenant_context import TenantContext, get_tenant_context


def test_session_requires_authentication():
    response = TestClient(create_app()).get("/api/v1/auth/session")
    assert response.status_code == 401


def test_session_returns_server_authorized_context():
    app = create_app()
    tenant = UUID("00000000-0000-0000-0000-000000000001")
    app.dependency_overrides[get_tenant_context] = lambda: TenantContext(
        connection=None, subject="user-1", tenant_id=tenant,
        role="advogado", scopes=frozenset({"casos:read"}),
    )
    response = TestClient(app).get("/api/v1/auth/session?tenant_id=other")
    assert response.status_code == 200
    assert response.json() == {
        "subject": "user-1", "tenant_id": str(tenant),
        "role": "advogado", "scopes": ["casos:read"],
    }
