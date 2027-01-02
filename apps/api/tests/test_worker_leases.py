from uuid import uuid4

import pytest

from dz23_api.page_inventory import claim_page_inventory
from dz23_api.page_processing import claim_page_processing
from dz23_api.worker_leases import MAX_LEASE_ATTEMPTS, expire_exhausted_leases
from dz23_api.zip_jobs import claim_zip_job


class RecordingConnection:
    def __init__(self):
        self.calls = []

    def execute(self, query, params):
        statement = query if isinstance(query, str) else query.as_string()
        self.calls.append((statement, params))
        return self

    def fetchone(self):
        return None


@pytest.mark.parametrize(
    ("claim", "table"),
    [
        (claim_zip_job, "f205_zip_jobs"),
        (claim_page_inventory, "f207_page_inventory_jobs"),
        (claim_page_processing, "f208_page_processing_jobs"),
    ],
)
def test_claim_reconciles_expired_leases_before_selecting(claim, table):
    connection = RecordingConnection()
    tenant = uuid4()
    assert claim(connection, tenant, "worker", 30) is None
    reconcile, select = connection.calls
    assert f'"{table}"' in reconcile[0]
    assert "lease_until <= now()" in reconcile[0]
    assert "FOR UPDATE SKIP LOCKED" in reconcile[0]
    assert reconcile[1] == (tenant, MAX_LEASE_ATTEMPTS, tenant)
    assert "attempts < %s" in select[0]
    assert select[1] == (tenant, MAX_LEASE_ATTEMPTS)


@pytest.mark.parametrize("claim", [claim_zip_job, claim_page_inventory, claim_page_processing])
def test_claim_rejects_nonpositive_lease_without_database_access(claim):
    connection = RecordingConnection()
    with pytest.raises(ValueError, match="lease_seconds"):
        claim(connection, uuid4(), "worker", 0)
    assert connection.calls == []


def test_reconciliation_rejects_unknown_queue():
    connection = RecordingConnection()
    with pytest.raises(ValueError, match="fila"):
        expire_exhausted_leases(connection, uuid4(), "unknown")  # type: ignore[arg-type]
    assert connection.calls == []
