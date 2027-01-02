from types import SimpleNamespace
from uuid import uuid4

import psycopg
import pytest

from dz23_api import worker_runtime

_read_worker_context = worker_runtime._read_worker_context


@pytest.fixture(autouse=True)
def authorized_worker_context(monkeypatch):
    monkeypatch.setattr(
        worker_runtime,
        "_read_worker_context",
        lambda connection, tenant: worker_runtime._WorkerContext(tenant, None),
    )
    monkeypatch.setattr(worker_runtime, "reconcile_zip_artifacts", lambda *args: 0)


def test_worker_requires_matching_existing_context():
    tenant = uuid4()

    class ContextConnection:
        autocommit = False

        def execute(self, query):
            assert "current_setting" in query
            return SimpleNamespace(fetchone=lambda: (str(tenant), "user-a"))

    connection = ContextConnection()
    assert _read_worker_context(connection, tenant).user_id == "user-a"
    with pytest.raises(ValueError, match="contexto autorizado"):
        _read_worker_context(connection, uuid4())
    connection.autocommit = True
    with pytest.raises(ValueError, match="transação"):
        _read_worker_context(connection, tenant)


def test_restore_worker_context_is_transaction_local():
    calls = []
    connection = SimpleNamespace(autocommit=False, execute=lambda *args: calls.append(args))
    tenant = uuid4()
    worker_runtime._restore_worker_context(
        connection, worker_runtime._WorkerContext(tenant, "user-a")
    )
    assert calls == [
        (
            "SELECT set_config('app.tenant_id', %s, true), set_config('app.user_id', %s, true)",
            (str(tenant), "user-a"),
        )
    ]


def _settings():
    return object()


class FakeConnection:
    autocommit = False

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
    monkeypatch.setattr(worker_runtime, "fail_zip_job", lambda *args: True)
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


def test_drain_retries_claim_conflict_with_rollback(monkeypatch):
    connection = FakeConnection()
    calls = []

    def claim(*args):
        calls.append(1)
        if len(calls) < 3:
            raise psycopg.errors.SerializationFailure("conflito sintético")
        return None

    waits = []
    monkeypatch.setattr(worker_runtime, "claim_page_inventory", claim)
    monkeypatch.setattr(worker_runtime, "sleep", waits.append)
    results = worker_runtime.drain_worker(
        connection, uuid4(), "worker", _settings(), "page_inventory", max_jobs=2
    )
    assert [result.status for result in results] == ["idle"]
    assert connection.rollbacks == 2
    assert connection.commits == 1
    assert waits == [0.05, 0.1]


def test_drain_stops_after_claim_retry_limit(monkeypatch):
    connection = FakeConnection()
    calls = []

    def claim(*args):
        calls.append(1)
        raise psycopg.errors.DeadlockDetected("conflito sintético")

    monkeypatch.setattr(worker_runtime, "claim_page_inventory", claim)
    monkeypatch.setattr(worker_runtime, "sleep", lambda _: None)
    results = worker_runtime.drain_worker(
        connection, uuid4(), "worker", _settings(), "page_inventory", max_jobs=10
    )
    assert [result.status for result in results] == ["failed"]
    assert len(calls) == connection.rollbacks == 3
    assert connection.commits == 0


def test_drain_does_not_replay_after_uncertain_commit(monkeypatch):
    class UncertainCommit(FakeConnection):
        def commit(self):
            self.commits += 1
            raise psycopg.OperationalError("conexão interrompida")

    connection = UncertainCommit()
    calls = []

    def run(*args, **kwargs):
        calls.append(1)
        return worker_runtime.WorkerResult("zip", "completed", uuid4())

    monkeypatch.setattr(worker_runtime, "run_worker_once", run)
    results = worker_runtime.drain_worker(
        connection, uuid4(), "worker", _settings(), "zip", max_jobs=5
    )
    assert [result.status for result in results] == ["failed"]
    assert "Commit não confirmado" in results[0].detail
    assert len(calls) == connection.commits == connection.rollbacks == 1


def test_drain_rejects_invalid_lease_before_claim():
    with pytest.raises(ValueError, match="lease_seconds"):
        worker_runtime.drain_worker(
            FakeConnection(), uuid4(), "worker", _settings(), "zip", lease_seconds=0
        )
