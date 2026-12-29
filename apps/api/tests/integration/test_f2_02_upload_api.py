from __future__ import annotations

import hashlib
import io
import os
import zipfile
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from dataclasses import replace
from pathlib import Path
from threading import Barrier
from uuid import UUID, uuid4

import psycopg
import pytest
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject
from test_cases_api import (  # noqa: F401
    TENANT_A,
    TENANT_B,
    _admin_url,
    _client,
    _headers,
    _runtime_url,
    f102_database,
)

import dz23_api.page_inventory as inventory_module
import dz23_api.page_processing as processing_module
import dz23_api.uploads as uploads_module
from dz23_api.config import get_settings
from dz23_api.ocr import OcrResult
from dz23_api.page_inventory import (
    claim_page_inventory,
    enqueue_page_inventory,
    enumerate_page_inventory,
)
from dz23_api.page_processing import (
    claim_page_processing,
    enqueue_page_processing,
    process_page_job,
)
from dz23_api.tenant_context import ROLE_SCOPES, TenantContext
from dz23_api.zip_extractor import extract_zip_job
from dz23_api.zip_jobs import (
    claim_zip_job,
    complete_zip_job,
    enqueue_zip_job,
    reserve_zip_output,
)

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
        conn.execute((migration_root / "009_f2_04_upload_reconciliation.up.sql").read_text())
        conn.execute((migration_root / "010_f2_06_zip_jobs.up.sql").read_text())
        conn.execute((migration_root / "011_f2_07_zip_extraction.up.sql").read_text())
        conn.execute((migration_root / "012_f2_08_page_inventory_jobs.up.sql").read_text())
        conn.execute((migration_root / "013_f2_09_selective_page_processing.up.sql").read_text())
        conn.execute((migration_root / "014_f2_02_upload_part_size.up.sql").read_text())
        conn.execute("GRANT SELECT, INSERT, UPDATE ON f201_documents TO dz23_f102_app")
        conn.execute("GRANT SELECT, INSERT, UPDATE ON f201_document_pages TO dz23_f102_app")
        conn.execute(
            "GRANT SELECT, INSERT, UPDATE ON f202_upload_sessions, f202_upload_parts "
            "TO dz23_f102_app"
        )
        conn.execute(
            "GRANT SELECT, INSERT, UPDATE ON f204_upload_quotas, f204_upload_cleanup_tasks "
            "TO dz23_f102_app"
        )
        conn.execute("GRANT SELECT, INSERT, UPDATE ON f205_zip_jobs TO dz23_f102_app")
        conn.execute("GRANT SELECT, INSERT ON f206_zip_entries TO dz23_f102_app")
        conn.execute("GRANT SELECT, INSERT, UPDATE ON f207_page_inventory_jobs TO dz23_f102_app")
        conn.execute("GRANT SELECT, INSERT, UPDATE ON f208_page_processing_jobs TO dz23_f102_app")
    yield
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute("DROP TABLE IF EXISTS f204_upload_cleanup_tasks CASCADE")
        conn.execute("DROP TABLE IF EXISTS f204_upload_quotas CASCADE")
        conn.execute("DROP TABLE IF EXISTS f205_zip_jobs CASCADE")
        conn.execute("DROP TABLE IF EXISTS f206_zip_entries CASCADE")
        conn.execute("DROP TABLE IF EXISTS f207_page_inventory_jobs CASCADE")
        conn.execute("DROP TABLE IF EXISTS f208_page_processing_jobs CASCADE")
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
    assert session["case_id"] == str(case_id)
    assert session["storage_backend"] == "local"
    assert session["part_size_bytes"] == 1024
    assert session["total_parts"] == 2
    assert session["expiration"] == session["expires_at"]
    assert session["protocolo"] == "dz23.multipart.v1"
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


def test_upload_replay_compares_payload_and_resume_is_tenant_scoped(upload_database: None):
    case_id = _case_id(TENANT_A)
    headers_a = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    key = "f2-02-contract-replay-01"
    payload = {"file_name": "resume.pdf", "size_bytes": 1024, "total_parts": 1}
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers_a, "Idempotency-Key": key},
        json=payload,
    )
    assert created.status_code == 201
    upload_id = created.json()["id"]

    different = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers_a, "Idempotency-Key": key},
        json={**payload, "file_name": "outro.pdf"},
    )
    assert different.status_code == 409

    assert (
        _client()
        .put(
            f"/api/v1/uploads/{upload_id}/parts/1",
            headers=headers_a,
            content=b"R" * 1024,
        )
        .status_code
        == 200
    )
    resumed = _client().get(f"/api/v1/uploads/{upload_id}", headers=headers_a)
    assert resumed.status_code == 200
    assert resumed.json()["case_id"] == str(case_id)
    assert resumed.json()["parts"][0]["part_number"] == 1
    assert resumed.json()["parts"][0]["size_bytes"] == 1024

    headers_b = _headers(subject="user-b", tenant_id=TENANT_B, scope="casos:write")
    hidden = _client().get(f"/api/v1/uploads/{upload_id}", headers=headers_b)
    assert hidden.status_code == 404


def test_upload_cancel_is_idempotent_stateful_and_blocks_late_part(upload_database: None):
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-02-contract-cancel-01"},
        json={"file_name": "cancelar.pdf", "size_bytes": 1024, "total_parts": 1},
    )
    assert created.status_code == 201
    upload_id = created.json()["id"]

    cancelled = _client().delete(f"/api/v1/uploads/{upload_id}", headers=headers)
    assert cancelled.status_code == 200
    assert cancelled.json()["state"] == "cancelled"
    repeated = _client().delete(f"/api/v1/uploads/{upload_id}", headers=headers)
    assert repeated.status_code == 200
    assert repeated.json()["state"] == "cancelled"
    late_part = _client().put(
        f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=b"C" * 1024
    )
    assert late_part.status_code == 409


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


def test_upload_quota_is_reserved_server_side_and_rejects_overage(upload_database: None):
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute(
            "UPDATE f204_upload_quotas SET max_bytes = 1024 WHERE tenant_id = %s",
            (TENANT_A,),
        )
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    response = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-04-quota-overage"},
        json={"file_name": "peticao.pdf", "size_bytes": 2048, "total_parts": 2},
    )
    assert response.status_code == 429
    with psycopg.connect(_admin_url()) as conn:
        conn.execute(
            "UPDATE f204_upload_quotas SET max_bytes = 21474836480 WHERE tenant_id = %s",
            (TENANT_A,),
        )


def test_reconciliation_expires_session_releases_quota_and_cleans_local_task(
    upload_database: None,
):
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    create = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-04-reconcile-01"},
        json={"file_name": "expirado.pdf", "size_bytes": 1024, "total_parts": 1},
    )
    assert create.status_code == 201
    upload_id = create.json()["id"]
    with psycopg.connect(_admin_url(), autocommit=True) as conn:
        conn.execute(
            "UPDATE f202_upload_sessions "
            "SET expires_at = now() - interval '1 minute' WHERE id = %s",
            (upload_id,),
        )
    admin_headers = _headers(subject="reconcile-admin-a", tenant_id=TENANT_A, scope="portal:manage")
    reconciled = _client().post("/api/v1/uploads/reconcile-expired", headers=admin_headers)
    assert reconciled.status_code == 200
    assert reconciled.json()["expired_sessions"] >= 1
    assert reconciled.json()["cleanup_completed"] >= 1
    with psycopg.connect(_admin_url()) as conn:
        state = conn.execute(
            "SELECT state, quota_released_at FROM f202_upload_sessions WHERE id = %s",
            (upload_id,),
        ).fetchone()
        task = conn.execute(
            "SELECT state FROM f204_upload_cleanup_tasks WHERE session_id = %s",
            (upload_id,),
        ).fetchone()
    assert state[0] == "expired"
    assert state[1] is not None
    assert task == ("completed",)


def test_zip_job_fencing_rejects_stale_worker_and_releases_reservation(
    upload_database: None,
):
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-06-zip-job-01"},
        json={"file_name": "autos.zip", "size_bytes": 1024, "total_parts": 1},
    )
    assert created.status_code == 201
    session_id = UUID(created.json()["id"])

    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        job_id = enqueue_zip_job(conn, TENANT_A, session_id, f"{TENANT_A}/{session_id}/object")
        first = claim_zip_job(conn, TENANT_A, "worker-a", lease_seconds=300)
        assert first is not None
        assert first.job_id == job_id
        assert reserve_zip_output(conn, TENANT_A, first, 4096, 2) is True
        conn.execute(
            "UPDATE f205_zip_jobs SET lease_until = now() - interval '1 second' WHERE id = %s",
            (job_id,),
        )
        second = claim_zip_job(conn, TENANT_A, "worker-b", lease_seconds=300)
        assert second is not None
        assert second.fencing_token > first.fencing_token
        assert complete_zip_job(conn, TENANT_A, first) is False
        assert complete_zip_job(conn, TENANT_A, second) is True
        state = conn.execute("SELECT state FROM f205_zip_jobs WHERE id = %s", (job_id,)).fetchone()
        quota = conn.execute(
            "SELECT reserved_extraction_bytes, reserved_extraction_files "
            "FROM f204_upload_quotas WHERE tenant_id = %s",
            (TENANT_A,),
        ).fetchone()
    assert state == ("completed",)
    assert quota == (0, 0)


def test_zip_worker_extracts_to_tenant_staging_and_publishes_manifest(
    upload_database: None,
):
    source = io.BytesIO()
    with zipfile.ZipFile(source, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("pecas/peticao.txt", b"conteudo da peticao")
        archive.writestr("indice.txt", b"indice")
    payload = source.getvalue()
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-07-zip-extract-01"},
        json={"file_name": "autos.zip", "size_bytes": len(payload), "total_parts": 1},
    )
    assert created.status_code == 201
    upload_id = UUID(created.json()["id"])
    assert (
        _client()
        .put(f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=payload)
        .status_code
        == 200
    )
    assert (
        _client().post(f"/api/v1/uploads/{upload_id}/complete", headers=headers).status_code == 200
    )

    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        job_id = enqueue_zip_job(conn, TENANT_A, upload_id, f"{TENANT_A}/{upload_id}/autos.zip")
        job = claim_zip_job(conn, TENANT_A, "extractor-a", lease_seconds=300)
        assert job is not None and job.job_id == job_id
        extracted = extract_zip_job(conn, TENANT_A, job, get_settings())
        assert extracted == 2
        state = conn.execute("SELECT state FROM f205_zip_jobs WHERE id = %s", (job_id,)).fetchone()
        entries = conn.execute(
            "SELECT entry_name, size_bytes FROM f206_zip_entries "
            "WHERE job_id = %s ORDER BY entry_name",
            (job_id,),
        ).fetchall()
    assert state == ("completed",)
    assert entries == [("indice.txt", 6), ("pecas/peticao.txt", 19)]


def test_page_inventory_enumerates_pdf_without_marking_pages_ready(
    upload_database: None,
):
    pdf = io.BytesIO()
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.add_blank_page(width=612, height=792)
    writer.write(pdf)
    payload = pdf.getvalue()
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-08-page-inventory-01"},
        json={"file_name": "duas-paginas.pdf", "size_bytes": len(payload), "total_parts": 1},
    )
    assert created.status_code == 201
    upload_id = UUID(created.json()["id"])
    assert (
        _client()
        .put(f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=payload)
        .status_code
        == 200
    )
    completed = _client().post(f"/api/v1/uploads/{upload_id}/complete", headers=headers)
    assert completed.status_code == 200
    document_id = UUID(completed.json()["document_id"])

    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        job_id = enqueue_page_inventory(conn, TENANT_A, document_id)
        job = claim_page_inventory(conn, TENANT_A, "page-worker-a", lease_seconds=300)
        assert job is not None and job.job_id == job_id
        pages = enumerate_page_inventory(conn, TENANT_A, job, get_settings())
        assert pages == 2
        statuses = conn.execute(
            "SELECT page_number, status FROM f201_document_pages "
            "WHERE document_id = %s ORDER BY page_number",
            (document_id,),
        ).fetchall()
        state = conn.execute(
            "SELECT state FROM f207_page_inventory_jobs WHERE id = %s", (job_id,)
        ).fetchone()
    assert statuses == [(1, "pendente"), (2, "pendente")]
    assert state == ("completed",)


def test_selective_processing_blocks_ocr_without_marking_page_ready(
    ap30_identity,
):
    tenant_id, subject, case_id = ap30_identity
    pdf = io.BytesIO()
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.write(pdf)
    payload = pdf.getvalue()
    headers = _headers(subject=subject, tenant_id=tenant_id, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": "f2-09-selective-ocr-01"},
        json={"file_name": "digitalizado.pdf", "size_bytes": len(payload), "total_parts": 1},
    )
    assert created.status_code == 201
    upload_id = UUID(created.json()["id"])
    assert (
        _client()
        .put(f"/api/v1/uploads/{upload_id}/parts/1", headers=headers, content=payload)
        .status_code
        == 200
    )
    completed = _client().post(f"/api/v1/uploads/{upload_id}/complete", headers=headers)
    assert completed.status_code == 200
    document_id = UUID(completed.json()["document_id"])

    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.user_id', %s, true)", (subject,))
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(tenant_id),))
        inventory_job = enqueue_page_inventory(conn, tenant_id, document_id)
        inventory_claim = claim_page_inventory(conn, tenant_id, "page-worker-a", lease_seconds=300)
        assert inventory_claim is not None and inventory_claim.job_id == inventory_job
        assert enumerate_page_inventory(conn, tenant_id, inventory_claim, get_settings()) == 1
        page_id = conn.execute(
            "SELECT id FROM f201_document_pages WHERE document_id = %s", (document_id,)
        ).fetchone()[0]
        processing_job = enqueue_page_processing(conn, tenant_id, page_id)
        processing_claim = claim_page_processing(conn, tenant_id, "ocr-worker-a", lease_seconds=300)
        assert processing_claim is not None and processing_claim.job_id == processing_job
        assert process_page_job(conn, tenant_id, processing_claim, get_settings()) == "blocked_ocr"
        page = conn.execute(
            "SELECT status, text_source FROM f201_document_pages WHERE id = %s", (page_id,)
        ).fetchone()
        job_state = conn.execute(
            "SELECT state FROM f208_page_processing_jobs WHERE id = %s", (processing_job,)
        ).fetchone()
    assert page == ("pendente", None)
    assert job_state == ("blocked_ocr",)


@pytest.fixture
def ap30_identity(upload_database):
    """Empresa sintética própria: nenhuma tarefa de outro teste disputa o claim."""
    tenant_id, case_id = uuid4(), uuid4()
    subject = f"ap30-{uuid4()}"
    with psycopg.connect(_admin_url()) as conn:
        conn.execute(
            "INSERT INTO f102_tenants (id, name) VALUES (%s, 'AP30 sintético')", (tenant_id,)
        )
        conn.execute(
            "INSERT INTO f102_memberships (tenant_id, user_id, display_name, role) "
            "VALUES (%s, %s, 'Pessoa sintética', 'advogado')",
            (tenant_id, subject),
        )
        conn.execute(
            "INSERT INTO f102_cases (id, tenant_id, title, status, priority) "
            "VALUES (%s, %s, 'Caso sintético AP30', 'active', 'high')",
            (case_id, tenant_id),
        )
    return tenant_id, subject, case_id


@contextmanager
def _ap30_context(identity):
    tenant_id, subject, _ = identity
    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.user_id', %s, true)", (subject,))
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(tenant_id),))
        role = conn.execute(
            "SELECT role FROM f102_memberships WHERE tenant_id = %s AND user_id = %s AND is_active",
            (tenant_id, subject),
        ).fetchone()[0]
        yield TenantContext(conn, subject, tenant_id, role, ROLE_SCOPES[role])


def _ap30_pdf(identity, pages=3, text=False):
    writer = PdfWriter()
    for _ in range(pages):
        page = writer.add_blank_page(width=612, height=792)
        if text:
            font = DictionaryObject(
                {
                    NameObject("/Type"): NameObject("/Font"),
                    NameObject("/Subtype"): NameObject("/Type1"),
                    NameObject("/BaseFont"): NameObject("/Helvetica"),
                }
            )
            page[NameObject("/Resources")] = DictionaryObject(
                {NameObject("/Font"): DictionaryObject({NameObject("/F1"): font})}
            )
            stream = DecodedStreamObject()
            stream.set_data(
                b"BT /F1 12 Tf 30 700 Td (Documento sintetico AP30 para leitura.) Tj ET"
            )
            page[NameObject("/Contents")] = stream
    output = io.BytesIO()
    writer.write(output)
    payload = output.getvalue()
    tenant_id, subject, case_id = identity
    headers = _headers(subject=subject, tenant_id=tenant_id, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{case_id}/uploads",
        headers={**headers, "Idempotency-Key": f"ap30-{uuid4()}"},
        json={
            "file_name": "ap30.pdf",
            "size_bytes": len(payload),
            "total_parts": (len(payload) + 1023) // 1024,
        },
    )
    assert created.status_code == 201, created.text
    upload_id = created.json()["id"]
    for index, offset in enumerate(range(0, len(payload), 1024), 1):
        assert (
            _client()
            .put(
                f"/api/v1/uploads/{upload_id}/parts/{index}",
                headers=headers,
                content=payload[offset : offset + 1024],
            )
            .status_code
            == 200
        )
    response = _client().post(f"/api/v1/uploads/{upload_id}/complete", headers=headers)
    assert response.status_code == 200, response.text
    return UUID(response.json()["document_id"])


def _ap30_claim(identity, document_id):
    with _ap30_context(identity) as context:
        job_id = enqueue_page_inventory(context.connection, context.tenant_id, document_id)
        job = claim_page_inventory(context.connection, context.tenant_id, "ap30")
        assert job is not None and job.job_id == job_id
    return job


def _ap30_rows(context, document_id):
    return context.connection.execute(
        "SELECT p.id, p.page_number, p.status, j.id, j.state, j.last_error, j.attempts "
        "FROM f201_document_pages p LEFT JOIN f208_page_processing_jobs j "
        "ON j.tenant_id = p.tenant_id AND j.page_id = p.id "
        "WHERE p.document_id = %s ORDER BY p.page_number",
        (document_id,),
    ).fetchall()


def _ap30_legacy_pages(identity, count=5):
    document_id = _ap30_pdf(identity, pages=count)
    with _ap30_context(identity) as context:
        context.connection.execute(
            "UPDATE f201_documents SET status = 'enumerado' WHERE id = %s", (document_id,)
        )
        for number in range(1, count + 1):
            context.connection.execute(
                "INSERT INTO f201_document_pages "
                "(id, tenant_id, document_id, page_number, status) "
                "VALUES (%s, %s, %s, %s, 'pendente')",
                (uuid4(), context.tenant_id, document_id, number),
            )
    return document_id


def test_ap30_a01_inventory_publishes_one_job_per_page(ap30_identity):
    document = _ap30_pdf(ap30_identity)
    job = _ap30_claim(ap30_identity, document)
    with _ap30_context(ap30_identity) as context:
        assert (
            enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
            == 3
        )
    with _ap30_context(ap30_identity) as context:
        rows = _ap30_rows(context, document)
        assert [row[1] for row in rows] == [1, 2, 3]
        assert all(row[2] == "pendente" and row[3] and row[4] == "pending" for row in rows)


@pytest.mark.parametrize("sql_error", [False, True])
def test_ap30_a02_partial_publication_rolls_back_even_when_caller_catches(
    ap30_identity, monkeypatch, sql_error
):
    document = _ap30_pdf(ap30_identity)
    job = _ap30_claim(ap30_identity, document)
    original = processing_module.enqueue_page_processing
    calls = 0

    def interrupted(*args):
        nonlocal calls
        result = original(*args)
        calls += 1
        if calls == 2:
            if sql_error:
                args[0].execute("SELECT 1 / 0")
            raise RuntimeError("interrupção sintética")
        return result

    with monkeypatch.context() as patch:
        patch.setattr(inventory_module, "enqueue_page_processing", interrupted)
        with _ap30_context(ap30_identity) as context:
            expected_error = psycopg.errors.DivisionByZero if sql_error else RuntimeError
            with pytest.raises(expected_error):
                enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
            assert _ap30_rows(context, document) == []
            assert context.connection.execute(
                "SELECT status FROM f201_documents WHERE id = %s", (document,)
            ).fetchone() == ("aceito",)
    with _ap30_context(ap30_identity) as context:
        assert _ap30_rows(context, document) == []
        assert (
            enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
            == 3
        )


@pytest.mark.parametrize(
    "state", ["pending", "leased", "completed", "failed", "blocked_ocr", "cancelled"]
)
def test_ap30_a03_enqueue_preserves_existing_job(ap30_identity, state):
    document = _ap30_legacy_pages(ap30_identity, count=1)
    with _ap30_context(ap30_identity) as context:
        conn = context.connection
        page_id = _ap30_rows(context, document)[0][0]
        job_id = enqueue_page_processing(conn, context.tenant_id, page_id)
        conn.execute(
            "UPDATE f208_page_processing_jobs SET state = %s, last_error = 'motivo sintético', "
            "attempts = 2, fencing_token = 7, worker_id = 'original', "
            "lease_until = now() + interval '1 minute', completed_at = now() WHERE id = %s",
            (state, job_id),
        )
        before = conn.execute(
            "SELECT * FROM f208_page_processing_jobs WHERE id = %s", (job_id,)
        ).fetchone()
        for _ in range(3):
            assert enqueue_page_processing(conn, context.tenant_id, page_id) == job_id
            result = processing_module.reconcile_page_processing(context, document, batch_size=1)
            assert result.created == 0
        assert (
            conn.execute(
                "SELECT * FROM f208_page_processing_jobs WHERE id = %s", (job_id,)
            ).fetchone()
            == before
        )
        inventory_id = enqueue_page_inventory(conn, context.tenant_id, document)
        conn.execute(
            "UPDATE f207_page_inventory_jobs SET state = 'failed', "
            "last_error = 'preservar' WHERE id = %s",
            (inventory_id,),
        )
        assert enqueue_page_inventory(conn, context.tenant_id, document) == inventory_id
        assert conn.execute(
            "SELECT state, last_error FROM f207_page_inventory_jobs WHERE id = %s", (inventory_id,)
        ).fetchone() == ("failed", "preservar")


def test_ap30_a04_reconcile_bounded_batches_without_skipping(ap30_identity):
    document = _ap30_legacy_pages(ap30_identity)
    for expected in (2, 2, 1, 0):
        with _ap30_context(ap30_identity) as context:
            result = processing_module.reconcile_page_processing(context, document, batch_size=2)
            assert result.examined == result.created == expected
    with _ap30_context(ap30_identity) as context:
        assert len({row[3] for row in _ap30_rows(context, document)}) == 5


@pytest.mark.parametrize("rollback_first", [False, True])
def test_ap30_a05_concurrent_reconciliation_is_unique(ap30_identity, rollback_first):
    document = _ap30_legacy_pages(ap30_identity, count=6)
    barrier = Barrier(2, timeout=10)

    def reconcile(index):
        with _ap30_context(ap30_identity) as context:
            context.connection.execute("SET LOCAL statement_timeout = '10s'")
            barrier.wait()
            result = processing_module.reconcile_page_processing(context, document, batch_size=3)
            barrier.wait()  # Ambos mantêm os locks até terminar a seleção do outro.
            if rollback_first and index == 0:
                context.connection.rollback()
            return result.created

    with ThreadPoolExecutor(max_workers=2) as pool:
        futures = [pool.submit(reconcile, index) for index in range(2)]
        assert sorted(f.result(timeout=20) for f in futures) == [3, 3]
    with _ap30_context(ap30_identity) as context:
        missing = processing_module.reconcile_page_processing(context, document, batch_size=6)
        assert missing.created == (3 if rollback_first else 0)
        rows = _ap30_rows(context, document)
        assert len(rows) == len({row[3] for row in rows}) == 6


def test_ap30_a06_expired_claim_recovers_without_partial_publication(ap30_identity):
    document = _ap30_pdf(ap30_identity)
    first = _ap30_claim(ap30_identity, document)
    with _ap30_context(ap30_identity) as context:
        context.connection.execute(
            "UPDATE f207_page_inventory_jobs SET lease_until = now() - interval '1 second' "
            "WHERE id = %s",
            (first.job_id,),
        )
    with _ap30_context(ap30_identity) as context:
        second = claim_page_inventory(context.connection, context.tenant_id, "recovery")
        assert second.fencing_token > first.fencing_token
    with _ap30_context(ap30_identity) as context:
        with pytest.raises(ValueError, match="lease"):
            enumerate_page_inventory(context.connection, context.tenant_id, first, get_settings())
        assert _ap30_rows(context, document) == []
    with _ap30_context(ap30_identity) as context:
        enumerate_page_inventory(context.connection, context.tenant_id, second, get_settings())
    with _ap30_context(ap30_identity) as context:
        before = _ap30_rows(context, document)
        with pytest.raises(ValueError, match="lease"):
            enumerate_page_inventory(context.connection, context.tenant_id, first, get_settings())
        assert _ap30_rows(context, document) == before


def test_ap30_a07_real_text_processing_without_manual_enqueue(ap30_identity):
    document = _ap30_pdf(ap30_identity, pages=1, text=True)
    job = _ap30_claim(ap30_identity, document)
    with _ap30_context(ap30_identity) as context:
        enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
    with _ap30_context(ap30_identity) as context:
        processing = claim_page_processing(context.connection, context.tenant_id, "text")
        assert processing is not None
        assert (
            process_page_job(context.connection, context.tenant_id, processing, get_settings())
            == "completed"
        )
    with _ap30_context(ap30_identity) as context:
        assert context.connection.execute(
            "SELECT status, text_content FROM f201_document_pages WHERE document_id = %s",
            (document,),
        ).fetchone() == ("pronta", "Documento sintetico AP30 para leitura.")


def test_ap30_a08_missing_ocr_remains_blocked_with_reason(ap30_identity):
    document = _ap30_pdf(ap30_identity, pages=1)
    job = _ap30_claim(ap30_identity, document)
    settings = get_settings().model_copy(update={"ocr_tesseract_binary": None})
    with _ap30_context(ap30_identity) as context:
        enumerate_page_inventory(context.connection, context.tenant_id, job, settings)
        processing = claim_page_processing(context.connection, context.tenant_id, "ocr")
        assert processing is not None
        assert (
            process_page_job(context.connection, context.tenant_id, processing, settings)
            == "blocked_ocr"
        )
        before = _ap30_rows(context, document)
        assert before[0][2] == "pendente" and before[0][5]
        for _ in range(3):
            assert processing_module.reconcile_page_processing(context, document).created == 0
        assert _ap30_rows(context, document) == before


def test_ap30_a09_reconciliation_respects_context_and_role(ap30_identity):
    document = _ap30_legacy_pages(ap30_identity, count=1)
    with _ap30_context((TENANT_B, "user-b", _case_id(TENANT_B))) as context:
        assert processing_module.reconcile_page_processing(context, document).created == 0
    with _ap30_context(ap30_identity) as context:
        assert _ap30_rows(context, document)[0][3] is None
        with pytest.raises(PermissionError):
            processing_module.reconcile_page_processing(
                replace(context, scopes=frozenset()), document
            )
        with pytest.raises(PermissionError):
            processing_module.reconcile_page_processing(
                replace(context, tenant_id=TENANT_B), document
            )
        assert processing_module.reconcile_page_processing(context, document).created == 1


@pytest.mark.parametrize("limit", [0, -1, 1001, True, 1.5])
def test_ap30_reconciliation_rejects_invalid_batch(ap30_identity, limit):
    with _ap30_context(ap30_identity) as context:
        with pytest.raises(ValueError):
            processing_module.reconcile_page_processing(context, uuid4(), batch_size=limit)


def test_ap30_outer_rollback_preserves_claim_for_retry(ap30_identity):
    document = _ap30_pdf(ap30_identity)
    job = _ap30_claim(ap30_identity, document)
    with pytest.raises(RuntimeError, match="antes do commit"):
        with _ap30_context(ap30_identity) as context:
            enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
            raise RuntimeError("interrupção sintética antes do commit")
    with _ap30_context(ap30_identity) as context:
        assert _ap30_rows(context, document) == []
        assert context.connection.execute(
            "SELECT state FROM f207_page_inventory_jobs WHERE id = %s", (job.job_id,)
        ).fetchone() == ("leased",)
        assert (
            enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
            == 3
        )


def test_ap30_expiration_during_publication_rolls_back(ap30_identity, monkeypatch):
    document = _ap30_pdf(ap30_identity, pages=1)
    job = _ap30_claim(ap30_identity, document)
    original = processing_module.enqueue_page_processing

    def expire_after_enqueue(connection, tenant_id, page_id):
        result = original(connection, tenant_id, page_id)
        connection.execute(
            "UPDATE f207_page_inventory_jobs "
            "SET lease_until = clock_timestamp() - interval '1 microsecond' WHERE id = %s",
            (job.job_id,),
        )
        return result

    monkeypatch.setattr(inventory_module, "enqueue_page_processing", expire_after_enqueue)
    with _ap30_context(ap30_identity) as context:
        with pytest.raises(ValueError, match="lease.*expirou"):
            enumerate_page_inventory(context.connection, context.tenant_id, job, get_settings())
    with _ap30_context(ap30_identity) as context:
        assert _ap30_rows(context, document) == []
        assert context.connection.execute(
            "SELECT status FROM f201_documents WHERE id = %s", (document,)
        ).fetchone() == ("aceito",)


def test_ap30_reconciliation_preserves_non_pending_pages(ap30_identity):
    document = _ap30_legacy_pages(ap30_identity, count=5)
    with _ap30_context(ap30_identity) as context:
        for number, status in enumerate(("pronta", "falhou", "ilegivel", "processando"), 1):
            context.connection.execute(
                "UPDATE f201_document_pages SET status = %s "
                "WHERE document_id = %s AND page_number = %s",
                (status, document, number),
            )
        before = _ap30_rows(context, document)
        result = processing_module.reconcile_page_processing(context, document)
        assert result.examined == result.created == 1
        after = _ap30_rows(context, document)
        assert before[:4] == after[:4]
        assert after[4][3] is not None


def _ap30_processing_fixture(identity, mode, monkeypatch):
    document = _ap30_pdf(identity, pages=1, text=mode == "text")
    inventory = _ap30_claim(identity, document)
    settings = get_settings().model_copy(update={"ocr_tesseract_binary": None})
    if mode == "ocr":
        # O banco e o PDF são reais; só a resposta do adaptador OCR é sintética.
        settings = settings.model_copy(update={"ocr_tesseract_binary": "adaptador-sintetico"})
        monkeypatch.setattr(
            processing_module.TesseractOcrEngine,
            "recognize",
            lambda self, image_path: OcrResult("Texto OCR sintético AP30", 0.99, ()),
        )
    with _ap30_context(identity) as context:
        enumerate_page_inventory(context.connection, context.tenant_id, inventory, settings)
        job = claim_page_processing(context.connection, context.tenant_id, "ap30-ri01")
        assert job is not None
    return document, job, settings


@pytest.mark.parametrize("status", ["pronta", "ilegivel", "processando", "falhou"])
@pytest.mark.parametrize("mode", ["text", "ocr", "blocked"])
def test_ap30_page_state_changed_after_claim_is_preserved(ap30_identity, monkeypatch, status, mode):
    _, job, settings = _ap30_processing_fixture(ap30_identity, mode, monkeypatch)
    # Outra transação confirma uma decisão sobre a página após o claim.
    with _ap30_context(ap30_identity) as other:
        other.connection.execute(
            "UPDATE f201_document_pages SET status = %s, text_content = 'revisão preservada', "
            "text_source = 'ocr', ocr_confidence = 0.5, processed_at = clock_timestamp(), "
            "processing_error = 'decisão sintética' WHERE id = %s",
            (status, job.page_id),
        )
        before = _ap30_processing_snapshot(other, job)
    with _ap30_context(ap30_identity) as context:
        with pytest.raises(ValueError, match="página|lease"):
            process_page_job(context.connection, context.tenant_id, job, settings)
        assert _ap30_processing_snapshot(context, job) == before
    # A captura do erro e o commit externo não podem publicar nenhum resultado.
    with _ap30_context(ap30_identity) as context:
        assert _ap30_processing_snapshot(context, job) == before


@pytest.mark.parametrize("status", ["pronta", "ilegivel", "processando", "falhou"])
@pytest.mark.parametrize("state", ["pending", "leased"])
def test_ap30_page_claim_skips_changed_pages(ap30_identity, monkeypatch, status, state):
    _, job, _ = _ap30_processing_fixture(ap30_identity, "text", monkeypatch)
    with _ap30_context(ap30_identity) as context:
        context.connection.execute(
            "UPDATE f201_document_pages SET status = %s WHERE id = %s", (status, job.page_id)
        )
        context.connection.execute(
            "UPDATE f208_page_processing_jobs SET state = %s, "
            "lease_until = clock_timestamp() - interval '1 second' WHERE id = %s",
            (state, job.job_id),
        )
        before = _ap30_processing_snapshot(context, job)
    with _ap30_context(ap30_identity) as context:
        assert claim_page_processing(context.connection, context.tenant_id, "concorrente") is None
        assert _ap30_processing_snapshot(context, job) == before
    with _ap30_context(ap30_identity) as context:
        assert _ap30_processing_snapshot(context, job) == before


@pytest.mark.parametrize("mode", ["text", "ocr", "blocked"])
def test_ap30_page_and_job_locked_during_read(ap30_identity, monkeypatch, mode):
    _, job, settings = _ap30_processing_fixture(ap30_identity, mode, monkeypatch)
    original = processing_module._read_text_layer
    checked = False

    def read_while_other_connection_checks_locks(*args):
        nonlocal checked
        with _ap30_context(ap30_identity) as other:
            for query, row_id in [
                ("SELECT id FROM f201_document_pages WHERE id = %s FOR UPDATE NOWAIT", job.page_id),
                (
                    "SELECT id FROM f208_page_processing_jobs WHERE id = %s FOR UPDATE NOWAIT",
                    job.job_id,
                ),
            ]:
                with pytest.raises(psycopg.errors.LockNotAvailable):
                    with other.connection.transaction():
                        other.connection.execute(query, (row_id,))
        checked = True
        return original(*args)

    monkeypatch.setattr(
        processing_module, "_read_text_layer", read_while_other_connection_checks_locks
    )
    with _ap30_context(ap30_identity) as context:
        expected = "blocked_ocr" if mode == "blocked" else "completed"
        assert process_page_job(context.connection, context.tenant_id, job, settings) == expected
    assert checked
    with _ap30_context(ap30_identity) as context:
        assert context.connection.execute(
            "SELECT id FROM f201_document_pages WHERE id = %s FOR UPDATE NOWAIT", (job.page_id,)
        ).fetchone() == (job.page_id,)


def test_ap30_page_claim_skips_locked_page(ap30_identity, monkeypatch):
    _, job, _ = _ap30_processing_fixture(ap30_identity, "text", monkeypatch)
    with _ap30_context(ap30_identity) as context:
        context.connection.execute(
            "UPDATE f208_page_processing_jobs SET state = 'pending' WHERE id = %s", (job.job_id,)
        )
    with _ap30_context(ap30_identity) as holder:
        holder.connection.execute(
            "SELECT id FROM f201_document_pages WHERE id = %s FOR UPDATE", (job.page_id,)
        )
        before = _ap30_processing_snapshot(holder, job)
        with _ap30_context(ap30_identity) as contender:
            contender.connection.execute("SET LOCAL statement_timeout = '2s'")
            assert (
                claim_page_processing(contender.connection, contender.tenant_id, "concorrente")
                is None
            )
        assert _ap30_processing_snapshot(holder, job) == before
    with _ap30_context(ap30_identity) as context:
        claimed = claim_page_processing(context.connection, context.tenant_id, "após liberação")
        assert claimed is not None and claimed.page_id == job.page_id


def _ap30_processing_snapshot(context, job):
    return (
        context.connection.execute(
            "SELECT * FROM f201_document_pages WHERE id = %s", (job.page_id,)
        ).fetchone(),
        context.connection.execute(
            "SELECT * FROM f208_page_processing_jobs WHERE id = %s", (job.job_id,)
        ).fetchone(),
    )


@pytest.mark.parametrize("mode", ["text", "ocr", "blocked"])
def test_ap30_ri01_superseded_processing_cannot_publish(ap30_identity, monkeypatch, mode):
    _, first, settings = _ap30_processing_fixture(ap30_identity, mode, monkeypatch)
    with _ap30_context(ap30_identity) as context:
        context.connection.execute(
            "UPDATE f208_page_processing_jobs SET lease_until = now() - interval '1 second' "
            "WHERE id = %s",
            (first.job_id,),
        )
    with _ap30_context(ap30_identity) as context:
        second = claim_page_processing(context.connection, context.tenant_id, "retomada")
        assert second.fencing_token > first.fencing_token
        before = _ap30_processing_snapshot(context, second)
    with _ap30_context(ap30_identity) as context:
        with pytest.raises(ValueError, match="lease"):
            process_page_job(context.connection, context.tenant_id, first, settings)
        assert _ap30_processing_snapshot(context, second) == before
    with _ap30_context(ap30_identity) as context:
        assert _ap30_processing_snapshot(context, second) == before
        expected = "blocked_ocr" if mode == "blocked" else "completed"
        assert process_page_job(context.connection, context.tenant_id, second, settings) == expected


@pytest.mark.parametrize("mode", ["text", "ocr", "blocked"])
def test_ap30_ri01_deadline_uses_current_database_clock(ap30_identity, monkeypatch, mode):
    _, job, settings = _ap30_processing_fixture(ap30_identity, mode, monkeypatch)
    with _ap30_context(ap30_identity) as context:
        # Prazo posterior ao início da transação, mas anterior à publicação.
        # Sem sleeps: distingue clock_timestamp() de now() de forma determinística.
        context.connection.execute(
            "UPDATE f208_page_processing_jobs SET lease_until = clock_timestamp() WHERE id = %s",
            (job.job_id,),
        )
        assert context.connection.execute(
            "SELECT lease_until > now(), lease_until < clock_timestamp() "
            "FROM f208_page_processing_jobs WHERE id = %s",
            (job.job_id,),
        ).fetchone() == (True, True)
        before = _ap30_processing_snapshot(context, job)
        with pytest.raises(ValueError, match="lease"):
            process_page_job(context.connection, context.tenant_id, job, settings)
        assert _ap30_processing_snapshot(context, job) == before
    with _ap30_context(ap30_identity) as context:
        assert _ap30_processing_snapshot(context, job) == before


@pytest.mark.parametrize("mode", ["text", "ocr"])
@pytest.mark.parametrize("fault", ["python", "sql", "expiration"])
def test_ap30_ri01_publication_fault_rolls_back_page_and_job(
    ap30_identity, monkeypatch, mode, fault
):
    _, job, settings = _ap30_processing_fixture(ap30_identity, mode, monkeypatch)
    with _ap30_context(ap30_identity) as context:
        conn = context.connection
        before = _ap30_processing_snapshot(context, job)
        original_cursor = conn.cursor_factory
        triggered = False

        class InterruptedCursor(psycopg.Cursor):
            def execute(self, query, params=None, **kwargs):
                nonlocal triggered
                result = super().execute(query, params, **kwargs)
                if not triggered and "UPDATE f201_document_pages" in str(query):
                    triggered = True
                    if fault == "sql":
                        conn.execute("SELECT 1 / 0")
                    if fault == "python":
                        raise RuntimeError("interrupção sintética após gravar página")
                    conn.execute(
                        "UPDATE f208_page_processing_jobs "
                        "SET lease_until = clock_timestamp() WHERE id = %s",
                        (job.job_id,),
                    )
                return result

        conn.cursor_factory = InterruptedCursor
        expected = {
            "python": RuntimeError,
            "sql": psycopg.errors.DivisionByZero,
            "expiration": ValueError,
        }[fault]
        try:
            with pytest.raises(expected):
                process_page_job(conn, context.tenant_id, job, settings)
        finally:
            conn.cursor_factory = original_cursor
        assert triggered
        assert _ap30_processing_snapshot(context, job) == before
    with _ap30_context(ap30_identity) as context:
        assert _ap30_processing_snapshot(context, job) == before
        assert process_page_job(context.connection, context.tenant_id, job, settings) == "completed"


def test_ap30_ri01_blocked_transition_requires_updated_row(ap30_identity, monkeypatch):
    _, job, settings = _ap30_processing_fixture(ap30_identity, "blocked", monkeypatch)
    with _ap30_context(ap30_identity) as context:
        conn = context.connection
        before = _ap30_processing_snapshot(context, job)
        original_cursor = conn.cursor_factory
        triggered = False

        class ChangedStateCursor(psycopg.Cursor):
            def execute(self, query, params=None, **kwargs):
                nonlocal triggered
                if not triggered and "SET state = 'blocked_ocr'" in str(query):
                    triggered = True
                    conn.execute(
                        "UPDATE f208_page_processing_jobs SET state = 'cancelled' WHERE id = %s",
                        (job.job_id,),
                    )
                return super().execute(query, params, **kwargs)

        conn.cursor_factory = ChangedStateCursor
        try:
            with pytest.raises(ValueError, match="lease"):
                process_page_job(conn, context.tenant_id, job, settings)
        finally:
            conn.cursor_factory = original_cursor
        assert triggered
        assert _ap30_processing_snapshot(context, job) == before
    with _ap30_context(ap30_identity) as context:
        assert _ap30_processing_snapshot(context, job) == before


@pytest.mark.parametrize("change", ["inactive", "read_only", "identity"])
def test_ap30_ri02_reconciliation_rechecks_persisted_membership(ap30_identity, change):
    document = _ap30_legacy_pages(ap30_identity, count=1)
    with _ap30_context(ap30_identity) as context:
        before = _ap30_rows(context, document)
        if change == "identity":
            # Contexto de aplicação desatualizado não pode reutilizar outra identidade.
            checked_context = replace(context, subject="outra-identidade-sintetica")
        else:
            checked_context = context
            with psycopg.connect(_admin_url()) as admin:
                admin.execute(
                    "UPDATE f102_memberships SET is_active = %s, role = %s "
                    "WHERE tenant_id = %s AND user_id = %s",
                    (
                        change != "inactive",
                        "leitor_cliente" if change == "read_only" else "advogado",
                        context.tenant_id,
                        context.subject,
                    ),
                )
        with pytest.raises(PermissionError):
            processing_module.reconcile_page_processing(checked_context, document)
        assert _ap30_rows(context, document) == before
