from types import SimpleNamespace
from uuid import uuid4

import pytest

from dz23_api import worker_runtime


def _settings():
    return object()


def test_worker_runtime_reports_idle_without_claiming_publication(monkeypatch):
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", lambda *args: None)
    result = worker_runtime.run_worker_once(
        object(), uuid4(), "worker", _settings(), "page_inventory"
    )
    assert result.status == "idle"
    assert result.job_id is None


def test_worker_runtime_reports_failure_and_preserves_job_id(monkeypatch):
    job = SimpleNamespace(job_id=uuid4())
    monkeypatch.setattr(worker_runtime, "claim_zip_job", lambda *args: job)
    monkeypatch.setattr(
        worker_runtime,
        "extract_zip_job",
        lambda *args: (_ for _ in ()).throw(RuntimeError("falha sintética")),
    )
    result = worker_runtime.run_worker_once(object(), uuid4(), "worker", _settings(), "zip")
    assert result.status == "failed"
    assert result.job_id == job.job_id
    assert result.detail == "falha sintética"


def test_worker_runtime_marks_ocr_block_as_blocked(monkeypatch):
    job = SimpleNamespace(job_id=uuid4())
    monkeypatch.setattr(worker_runtime, "claim_page_processing", lambda *args: job)
    monkeypatch.setattr(worker_runtime, "process_page_job", lambda *args: "blocked_ocr")
    result = worker_runtime.run_worker_once(
        object(), uuid4(), "worker", _settings(), "page_processing"
    )
    assert result.status == "blocked"
    assert result.detail == "blocked_ocr"


def test_drain_worker_has_a_hard_limit(monkeypatch):
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", lambda *args: None)
    with pytest.raises(ValueError, match="positivo"):
        worker_runtime.drain_worker(
            object(), uuid4(), "worker", _settings(), "page_inventory", max_jobs=0
        )
