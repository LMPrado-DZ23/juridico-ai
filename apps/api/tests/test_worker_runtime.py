from types import SimpleNamespace
from uuid import uuid4

import pytest

from dz23_api import worker_runtime


def _settings():
    return object()


class FakeConnection:
    def __init__(self):
        self.commits = 0
        self.rollbacks = 0

    def commit(self):
        self.commits += 1

    def rollback(self):
        self.rollbacks += 1

    def execute(self, *args):
        return SimpleNamespace(fetchone=lambda: None)


def test_worker_runtime_reports_idle_without_claiming_publication(monkeypatch):
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", lambda *args: None)
    result = worker_runtime.run_worker_once(
        FakeConnection(), uuid4(), "worker", _settings(), "page_inventory"
    )
    assert result.status == "idle"
    assert result.job_id is None


def test_worker_runtime_reports_failure_and_preserves_job_id(monkeypatch):
    job = SimpleNamespace(job_id=uuid4(), fencing_token=1, reserved_bytes=0, reserved_files=0)
    monkeypatch.setattr(worker_runtime, "claim_zip_job", lambda *args: job)
    monkeypatch.setattr(
        worker_runtime,
        "extract_zip_job",
        lambda *args: (_ for _ in ()).throw(RuntimeError("falha sintética")),
    )
    result = worker_runtime.run_worker_once(FakeConnection(), uuid4(), "worker", _settings(), "zip")
    assert result.status == "failed"
    assert result.job_id == job.job_id
    assert result.detail == "falha sintética"


def test_worker_runtime_marks_ocr_block_as_blocked(monkeypatch):
    job = SimpleNamespace(job_id=uuid4())
    monkeypatch.setattr(worker_runtime, "claim_page_processing", lambda *args: job)
    monkeypatch.setattr(worker_runtime, "process_page_job", lambda *args: "blocked_ocr")
    result = worker_runtime.run_worker_once(
        FakeConnection(), uuid4(), "worker", _settings(), "page_processing"
    )
    assert result.status == "blocked"
    assert result.detail == "blocked_ocr"


def test_drain_worker_has_a_hard_limit(monkeypatch):
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", lambda *args: None)
    with pytest.raises(ValueError, match="positivo"):
        worker_runtime.drain_worker(
            object(), uuid4(), "worker", _settings(), "page_inventory", max_jobs=0
        )


def test_drain_worker_commits_each_job_and_stops_at_idle(monkeypatch):
    connection = FakeConnection()
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", lambda *args: None)
    results = worker_runtime.drain_worker(
        connection, uuid4(), "worker", _settings(), "page_inventory", max_jobs=3
    )
    assert [result.status for result in results] == ["idle"]
    assert connection.commits == 1
    assert connection.rollbacks == 0


def test_drain_worker_continues_after_failed_job(monkeypatch):
    connection = FakeConnection()
    job = SimpleNamespace(job_id=uuid4(), fencing_token=1)
    claims = iter([job, None])
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", lambda *args: next(claims))
    monkeypatch.setattr(
        worker_runtime,
        "enumerate_page_inventory",
        lambda *args: (_ for _ in ()).throw(RuntimeError("falha sintética")),
    )
    results = worker_runtime.drain_worker(
        connection, uuid4(), "worker", _settings(), "page_inventory", max_jobs=3
    )
    assert [result.status for result in results] == ["failed", "idle"]
    assert results[0].job_id == job.job_id
    assert connection.commits == 2
    assert connection.rollbacks == 0


def test_drain_worker_continues_after_blocked_job(monkeypatch):
    connection = FakeConnection()
    job = SimpleNamespace(job_id=uuid4())
    claims = iter([job, None])
    monkeypatch.setattr(worker_runtime, "claim_page_processing", lambda *args: next(claims))
    monkeypatch.setattr(worker_runtime, "process_page_job", lambda *args: "blocked_ocr")
    results = worker_runtime.drain_worker(
        connection, uuid4(), "worker", _settings(), "page_processing", max_jobs=3
    )
    assert [result.status for result in results] == ["blocked", "idle"]
    assert connection.commits == 2


def test_worker_runtime_rejects_unknown_kind():
    with pytest.raises(ValueError, match="inválido"):
        worker_runtime.run_worker_once(
            FakeConnection(),
            uuid4(),
            "worker",
            _settings(),
            "unknown",  # type: ignore[arg-type]
        )


@pytest.mark.parametrize(
    ("kind", "claim_name"),
    [
        ("zip", "claim_zip_job"),
        ("page_inventory", "claim_page_inventory"),
        ("page_processing", "claim_page_processing"),
    ],
)
@pytest.mark.parametrize("lease_seconds", [0, -1, 0.5, True])
def test_worker_runtime_rejects_non_positive_or_non_integer_lease_before_claim(
    monkeypatch, kind, claim_name, lease_seconds
):
    claimed = False

    def claim_must_not_run(*args):
        nonlocal claimed
        claimed = True
        raise AssertionError("claim não deveria ocorrer com lease inválido")

    monkeypatch.setattr(worker_runtime, claim_name, claim_must_not_run)
    with pytest.raises(ValueError, match="inteiro positivo"):
        worker_runtime.run_worker_once(
            FakeConnection(),
            uuid4(),
            "worker",
            _settings(),
            kind,
            lease_seconds=lease_seconds,
        )
    assert claimed is False
