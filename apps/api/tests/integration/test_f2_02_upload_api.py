from __future__ import annotations

import hashlib
import io
import os
import zipfile
from pathlib import Path
from uuid import UUID

import psycopg
import pytest
from pypdf import PdfWriter
from test_cases_api import (  # noqa: F401
    TENANT_A,
    TENANT_B,
    _admin_url,
    _client,
    _headers,
    _runtime_url,
    f102_database,
)

import dz23_api.uploads as uploads_module
from dz23_api import worker_runtime, zip_extractor
from dz23_api.config import get_settings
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
from dz23_api.zip_extractor import extract_zip_job
from dz23_api.zip_jobs import (
    claim_zip_job,
    complete_zip_job,
    enqueue_zip_job,
    fail_zip_job,
    reserve_zip_output,
)

pytestmark = pytest.mark.integration


def test_worker_restores_tenant_after_rollback_and_commit(upload_database: None, monkeypatch):
    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
        calls = []

        def run(connection, tenant, worker, settings, kind, **kwargs):
            assert connection.execute(
                "SELECT current_setting('app.tenant_id', true), "
                "current_setting('app.user_id', true)"
            ).fetchone() == (str(TENANT_A), "user-a")
            assert conn.execute(
                "SELECT count(*) FROM f205_zip_jobs WHERE tenant_id <> %s", (tenant,)
            ).fetchone() == (0,)
            calls.append(1)
            if len(calls) == 1:
                raise worker_runtime.RetryableClaimError("conflito sintético")
            status = "completed" if len(calls) == 2 else "idle"
            return worker_runtime.WorkerResult(kind, status)

        run_once = worker_runtime.run_worker_once
        monkeypatch.setattr(worker_runtime, "run_worker_once", run)
        monkeypatch.setattr(worker_runtime, "sleep", lambda _: None)
        results = worker_runtime.drain_worker(conn, TENANT_A, "worker-test", get_settings(), "zip")
        assert [result.status for result in results] == ["completed", "idle"]
        assert len(calls) == 3
        with pytest.raises(ValueError, match="contexto autorizado"):
            run_once(conn, TENANT_B, "worker-test", get_settings(), "zip")


@pytest.mark.parametrize("expired", [False, True])
def test_terminal_zip_failure_releases_quota_once(upload_database: None, expired: bool):
    from dz23_api.worker_leases import MAX_LEASE_ATTEMPTS

    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{_case_id(TENANT_A)}/uploads",
        headers={**headers, "Idempotency-Key": f"ap30-terminal-{expired}"},
        json={"file_name": "autos.zip", "size_bytes": 1024, "total_parts": 1},
    )
    assert created.status_code == 201
    session_id = UUID(created.json()["id"])
    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        before = conn.execute(
            "SELECT reserved_extraction_bytes, reserved_extraction_files "
            "FROM f204_upload_quotas WHERE tenant_id = %s",
            (TENANT_A,),
        ).fetchone()
        job_id = enqueue_zip_job(conn, TENANT_A, session_id, f"{TENANT_A}/{session_id}/object")
        job = claim_zip_job(conn, TENANT_A, "worker-test")
        assert job is not None and job.job_id == job_id
        assert reserve_zip_output(conn, TENANT_A, job, 512, 2)
        assert reserve_zip_output(conn, TENANT_A, job, 512, 2)
        assert not reserve_zip_output(conn, TENANT_A, job, 513, 2)
        if expired:
            conn.execute(
                "UPDATE f205_zip_jobs SET attempts = %s, lease_until = now() - interval '1 second' "
                "WHERE id = %s AND tenant_id = %s",
                (MAX_LEASE_ATTEMPTS, job_id, TENANT_A),
            )
            assert claim_zip_job(conn, TENANT_A, "worker-next") is None
        else:
            assert fail_zip_job(conn, TENANT_A, job, "falha sintética")
        assert not fail_zip_job(conn, TENANT_A, job, "repetição")
        assert not complete_zip_job(conn, TENANT_A, job)
        assert conn.execute(
            "SELECT state, reserved_bytes, reserved_files FROM f205_zip_jobs WHERE id = %s",
            (job_id,),
        ).fetchone() == ("failed", 0, 0)
        assert (
            conn.execute(
                "SELECT reserved_extraction_bytes, reserved_extraction_files "
                "FROM f204_upload_quotas WHERE tenant_id = %s",
                (TENANT_A,),
            ).fetchone()
            == before
        )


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


@pytest.mark.parametrize("failure", ["before_publish", "after_publish", "rollback", "commit"])
def test_zip_publication_reconciles_with_committed_manifest(
    upload_database: None, monkeypatch, failure: str
):
    source = io.BytesIO()
    with zipfile.ZipFile(source, "w") as archive:
        archive.writestr("peca.txt", b"conteudo sintetico")
    payload = source.getvalue()
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{_case_id(TENANT_A)}/uploads",
        headers={**headers, "Idempotency-Key": f"ap30-publication-{failure}"},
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
    settings = get_settings()
    directory = settings.upload_root / str(TENANT_A) / str(upload_id)
    with psycopg.connect(_runtime_url()) as conn:

        def context():
            conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))

        context()
        job_id = enqueue_zip_job(conn, TENANT_A, upload_id, f"{TENANT_A}/{upload_id}/object")
        job = claim_zip_job(conn, TENANT_A, "worker-test")
        assert job is not None
        conn.commit()
        context()
        publish = zip_extractor._publish_staging

        def fail_publish(staging, published):
            if failure == "after_publish":
                publish(staging, published)
            raise OSError("falha sintética de publicação")

        if failure in {"before_publish", "after_publish"}:
            monkeypatch.setattr(zip_extractor, "_publish_staging", fail_publish)
            with pytest.raises(OSError):
                extract_zip_job(conn, TENANT_A, job, settings)
            conn.rollback()
        else:
            assert extract_zip_job(conn, TENANT_A, job, settings) == 1
            # Outro reconciliador não pode apagar uma publicação ainda não confirmada.
            with psycopg.connect(_runtime_url()) as observer:
                observer.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
                zip_extractor.reconcile_zip_artifacts(observer, TENANT_A, settings)
            assert list(directory.glob(f".zip-published-{job_id.hex}-*"))
            conn.commit() if failure == "commit" else conn.rollback()
        context()
        published = list(directory.glob(f".zip-published-{job_id.hex}-*"))
        assert len(published) == (0 if failure == "before_publish" else 1)
        removed = zip_extractor.reconcile_zip_artifacts(conn, TENANT_A, settings)
        assert removed == (1 if failure in {"after_publish", "rollback"} else 0)
        assert zip_extractor.reconcile_zip_artifacts(conn, TENANT_A, settings) == 0
        entries = conn.execute(
            "SELECT extracted_path FROM f206_zip_entries WHERE tenant_id = %s AND job_id = %s",
            (TENANT_A, job_id),
        ).fetchall()
        if failure == "commit":
            assert len(entries) == 1
            assert (settings.upload_root / entries[0][0]).read_bytes() == b"conteudo sintetico"
        else:
            assert entries == []
            assert not list(directory.glob(f".zip-published-{job_id.hex}-*"))


def test_zip_lease_expires_inside_long_transaction(upload_database: None):
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{_case_id(TENANT_A)}/uploads",
        headers={**headers, "Idempotency-Key": "ap30-clock-lease"},
        json={"file_name": "autos.zip", "size_bytes": 1024, "total_parts": 1},
    )
    assert created.status_code == 201
    upload_id = UUID(created.json()["id"])
    with psycopg.connect(_runtime_url()) as conn:
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        enqueue_zip_job(conn, TENANT_A, upload_id, f"{TENANT_A}/{upload_id}/object")
        job = claim_zip_job(conn, TENANT_A, "worker-clock", lease_seconds=1)
        assert job is not None
        conn.execute("SELECT pg_sleep(1.2)")
        assert conn.execute(
            "SELECT now() < %s, clock_timestamp() > %s", (job.lease_until, job.lease_until)
        ).fetchone() == (True, True)
        assert not complete_zip_job(conn, TENANT_A, job)
        assert fail_zip_job(conn, TENANT_A, job, "lease expirada")


@pytest.mark.parametrize("kind", ["inventory", "processing"])
def test_page_lease_expires_inside_long_transaction(upload_database: None, kind: str):
    pdf = io.BytesIO()
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.write(pdf)
    payload = pdf.getvalue()
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
    created = _client().post(
        f"/api/v1/casos/{_case_id(TENANT_A)}/uploads",
        headers={**headers, "Idempotency-Key": f"ap30-page-clock-{kind}"},
        json={"file_name": "pagina.pdf", "size_bytes": len(payload), "total_parts": 1},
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
        enqueue_page_inventory(conn, TENANT_A, document_id)
        inventory = claim_page_inventory(
            conn, TENANT_A, "worker", lease_seconds=1 if kind == "inventory" else 300
        )
        assert inventory is not None
        if kind == "processing":
            assert enumerate_page_inventory(conn, TENANT_A, inventory, get_settings()) == 1
            page_id = conn.execute(
                "SELECT id FROM f201_document_pages WHERE document_id = %s", (document_id,)
            ).fetchone()[0]
            enqueue_page_processing(conn, TENANT_A, page_id)
            processing = claim_page_processing(conn, TENANT_A, "worker", lease_seconds=1)
            assert processing is not None
        conn.execute("SELECT pg_sleep(1.2)")
        conn.execute("SAVEPOINT expired_publication")
        with pytest.raises(ValueError, match="lease"):
            if kind == "inventory":
                enumerate_page_inventory(conn, TENANT_A, inventory, get_settings())
            else:
                process_page_job(conn, TENANT_A, processing, get_settings())
        conn.execute("ROLLBACK TO SAVEPOINT expired_publication")
        if kind == "inventory":
            assert conn.execute(
                "SELECT count(*) FROM f201_document_pages WHERE document_id = %s",
                (document_id,),
            ).fetchone() == (0,)
        assert conn.execute(
            "SELECT count(*) FROM f201_document_pages "
            "WHERE document_id = %s AND status <> 'pendente'",
            (document_id,),
        ).fetchone() == (0,)
        conn.rollback()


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
    upload_database: None,
):
    pdf = io.BytesIO()
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.write(pdf)
    payload = pdf.getvalue()
    case_id = _case_id(TENANT_A)
    headers = _headers(subject="user-a", tenant_id=TENANT_A, scope="casos:write")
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
        conn.execute("SELECT set_config('app.user_id', %s, true)", ("user-a",))
        conn.execute("SELECT set_config('app.tenant_id', %s, true)", (str(TENANT_A),))
        inventory_job = enqueue_page_inventory(conn, TENANT_A, document_id)
        inventory_claim = claim_page_inventory(conn, TENANT_A, "page-worker-a", lease_seconds=300)
        assert inventory_claim is not None and inventory_claim.job_id == inventory_job
        assert enumerate_page_inventory(conn, TENANT_A, inventory_claim, get_settings()) == 1
        page_id = conn.execute(
            "SELECT id FROM f201_document_pages WHERE document_id = %s", (document_id,)
        ).fetchone()[0]
        processing_job = enqueue_page_processing(conn, TENANT_A, page_id)
        processing_claim = claim_page_processing(conn, TENANT_A, "ocr-worker-a", lease_seconds=300)
        assert processing_claim is not None and processing_claim.job_id == processing_job
        assert process_page_job(conn, TENANT_A, processing_claim, get_settings()) == "blocked_ocr"
        page = conn.execute(
            "SELECT status, text_source FROM f201_document_pages WHERE id = %s", (page_id,)
        ).fetchone()
        job_state = conn.execute(
            "SELECT state FROM f208_page_processing_jobs WHERE id = %s", (processing_job,)
        ).fetchone()
    assert page == ("pendente", None)
    assert job_state == ("blocked_ocr",)
