from pathlib import Path

MIGRATION = Path(__file__).parents[1] / "migrations" / "015_ap54_simulation_foundation.up.sql"


def _sql() -> str:
    return MIGRATION.read_text(encoding="utf-8").lower()


def test_migration_isolated_and_fail_closed_by_default():
    sql = _sql()
    assert "create schema if not exists simulacao" in sql
    assert "revoke all on schema simulacao from public" in sql
    assert "revoke all on all tables in schema simulacao from public" in sql
    assert "alter table simulacao.sessoes enable row level security" in sql
    assert "alter table simulacao.sessoes force row level security" in sql
    assert "create role" not in sql


def test_migration_has_no_foreign_key_to_real_domain_and_guard_rejects_it():
    sql = _sql()
    assert "references public." not in sql
    assert "references f102_" not in sql
    assert "references f201_" not in sql
    assert "escrita_fora_do_schema_simulacao" in sql
    assert "target_schema <> 'simulacao'" in sql


def test_migration_has_idempotency_and_human_acceptance_markers():
    sql = _sql()
    assert "unique (tenant_id, session_id, command_id)" in sql
    assert "human_intervention_required" in sql
    assert "accepted_by_human" in sql
    assert "veio_de_simulacao boolean not null default true" in sql
