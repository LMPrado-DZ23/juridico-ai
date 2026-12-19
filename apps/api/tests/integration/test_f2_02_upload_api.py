from __future__ import annotations

import hashlib
import os
from pathlib import Path

import psycopg
import pytest
from test_cases_api import (  # noqa: F401
    TENANT_A,
    TENANT_B,
    _admin_url,
    _client,
    _headers,
    f102_database,
)

import dz23_api.uploads as uploads_module
from dz23_api.config import get_settings

pytestmark = pytest.mark.integration


@pytest.fixture(scope="module")
def upload_database(f102_database: None, tmp_path_factory: pytest.TempPathFactory) -> None:  # noqa: F811
    migration_root = Path(__file__).parents[2] / "migrations"
    storage_root = tmp_path_factory.mktemp("f2-02-upload")
    os.environ["DZ23_UPLOAD_STORAGE_ROOT"] = str(storage_root)
    os.environ["DZ23_UPLOAD_MAX_PART_BYTES"] = "1024"
    from dz23_api.config import get_settings

    get_settings.cache_clear()
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute((migration_root / "006_f2_01_documents_inventory.up.sql").read_text())
        conn.execute((migration_root / "007_f2_02_upload_sessions.up.sql").read_text())
        conn.execute((migration_root / "008_f2_03_object_storage.up.sql").read_text())
        conn.execute("GRANT SELECT, INSERT, UPDATE ON f201_documents TO dz23_f102_app")
        conn.execute("GRANT SELECT, INSERT ON f201_document_pages TO dz23_f102_app")
        conn.execute(
            "GRANT SELECT, INSERT, UPDATE ON f202_upload_sessions, f202_upload_parts "
            "TO dz23_f102_app"
        )
    yield
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS f202_upload_parts CASCADE")
        conn.execute("DROP TABLE IF EXISTS f202_upload_sessions CASCADE")
        conn.execute("DROP TABLE IF EXISTS f201_document_pages CASCADE")
        conn.execute("DROP TABLE IF EXISTS f201_documents CASCADE")
    os.environ.pop("DZ23_UPLOAD_STORAGE_ROOT", None)
    os.environ.pop("DZ23_UPLOAD_MAX_PART_BYTES", None)
    get_settings.cache_clear()


def _case_id(tenant_id):
    with psycopg.connect(_admin_url()) as conn:
        return conn.execute(
            "SELECT id FROM f102_cases WHERE tenant_id = %s ORDER BY id LIMIT 1", (tenant_id,)
        ).fetchone()[0]


def test_upload_is_idempotent_resumable_and_hashes_on_server(upload_database: None):
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    create = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-idempotency-01"},
        json={"file_name": "peticao.pdf", "size_bytes": 2048, "total_parts": 2},
    )
    assert create.status_code == 201
    session = create.json()
    repeated = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-idempotency-01"},
        json={"file_name": "peticao.pdf", "size_bytes": 2048, "total_parts": 2},
    )
    assert repeated.status_code == 200
    assert repeated.json()["id"] == session["id"]

    first = b"A" * 1024
    second = b"B" * 1024
    part_one = _client().put(
        f"/api/v1/uploads/{session['id']}/parts/1", headers=headers, content=first
    )
    assert part_one.status_code == 200
    same_part = _client().put(
        f"/api/v1/uploads/{session['id']}/parts/1", headers=headers, content=first
    )
    assert same_part.status_code == 200
    assert same_part.json()["already_present"] is True
    assert (
        _client()
        .put(f"/api/v1/uploads/{session['id']}/parts/2", headers=headers, content=second)
        .status_code
        == 200
    )

    completed = _client().post(f"/api/v1/uploads/{session['id']}/complete", headers=headers)
    assert completed.status_code == 200
    assert completed.json()["server_sha256"] == hashlib.sha256(first + second).hexdigest()
    assert completed.json()["size_bytes"] == 2048


def test_upload_rejects_different_retry_and_cross_tenant_case(upload_database: None):
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    create = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-idempotency-02"},
        json={"file_name": "peticao.pdf", "size_bytes": 1024, "total_parts": 1},
    )
    assert create.status_code == 201
    upload_id = create.json()["id"]
    assert (
        _client()
        .put(f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=b"A" * 1024)
        .status_code
        == 200
    )
    different = _client().put(
        f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=b"B" * 1024
    )
    assert different.status_code == 409

    cross_tenant = _client().post(
        f"/api/v1/casos/{_case_id(TENANT_B)}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-cross-tenant-01"},
        json={"file_name": "peticao.pdf", "size_bytes": 1024, "total_parts": 1},
    )
    assert cross_tenant.status_code == 404


def test_upload_requires_safe_name_and_complete_parts(upload_database: None):
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    invalid = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-invalid-name"},
        json={"file_name": "../segredo.pdf", "size_bytes": 1024, "total_parts": 1},
    )
    assert invalid.status_code == 422

    create = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-missing-part"},
        json={"file_name": "peticao.pdf", "size_bytes": 2048, "total_parts": 2},
    )
    upload_id = create.json()["id"]
    assert (
        _client()
        .put(f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=b"A" * 1024)
        .status_code
        == 200
    )
    assert (
        _client().post(f"/api/v1/uploads/{upload_id}/complete", headers=headers).status_code == 409
    )


class _FakeStorage:
    backend = "s3"

    def start_multipart(self, *, key: str, content_type: str) -> str:
        return "provider-upload-f2-03"

    def presign_part(self, *, key: str, upload_id: str, part_number: int) -> str:
        return f"https://storage.test/{upload_id}/{part_number}"

    def complete_multipart(self, *, key: str, upload_id: str, parts: list[dict]) -> str:
        return '"complete-etag"'

    def abort_multipart(self, *, key: str, upload_id: str) -> None:
        return None


def test_s3_presign_register_and_complete_are_tenant_scoped(
    upload_database: None, monkeypatch: pytest.MonkeyPatch
):
    os.environ["DZ23_UPLOAD_STORAGE_BACKEND"] = "s3"
    os.environ["DZ23_UPLOAD_S3_BUCKET"] = "dz23-test"
    get_settings.cache_clear()
    monkeypatch.setattr(uploads_module, "build_object_storage", lambda settings: _FakeStorage())
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    create = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-03-presign-01"},
        json={"file_name": "peticao.pdf", "size_bytes": 1024, "total_parts": 1},
    )
    assert create.status_code == 201
    upload_id = create.json()["id"]
    presigned = _client().post(f"/api/v1/uploads/{upload_id}/parts/1/presign", headers=headers)
    assert presigned.status_code == 200
    assert presigned.json()["url"].startswith("https://storage.test/")
    registered = _client().post(
        f"/api/v1/uploads/{upload_id}/parts/1/register",
        headers=headers,
        json={"size_bytes": 1024, "sha256": "a" * 64, "etag": '"part-etag"'},
    )
    assert registered.status_code == 200
    completed = _client().post(f"/api/v1/uploads/{upload_id}/complete", headers=headers)
    assert completed.status_code == 200
    assert completed.json()["server_sha256"] is None
    os.environ.pop("DZ23_UPLOAD_STORAGE_BACKEND", None)
    os.environ.pop("DZ23_UPLOAD_S3_BUCKET", None)
    get_settings.cache_clear()
