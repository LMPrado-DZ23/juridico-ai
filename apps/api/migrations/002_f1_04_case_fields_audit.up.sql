-- F1-04: campos existentes no formulário web e trilha append-only de mutações.
ALTER TABLE f102_cases
    ADD COLUMN IF NOT EXISTS class_id text,
    ADD COLUMN IF NOT EXISTS subject_id text;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f102_cases_tenant_id_id_key'
    ) THEN
        ALTER TABLE f102_cases
            ADD CONSTRAINT f102_cases_tenant_id_id_key UNIQUE (tenant_id, id);
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f102_cases_archived_consistency'
    ) THEN
        ALTER TABLE f102_cases
            ADD CONSTRAINT f102_cases_archived_consistency
            CHECK (lower(trim(status)) <> 'archived' OR deleted_at IS NOT NULL);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS f102_case_audit_events (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    case_id uuid NOT NULL,
    actor_user_id text NOT NULL,
    action text NOT NULL CHECK (length(trim(action)) BETWEEN 1 AND 80),
    before_state jsonb,
    after_state jsonb,
    event_hash text NOT NULL CHECK (length(trim(event_hash)) = 64),
    created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f102_case_audit_events_case_tenant_fk'
    ) THEN
        ALTER TABLE f102_case_audit_events
            ADD CONSTRAINT f102_case_audit_events_case_tenant_fk
            FOREIGN KEY (tenant_id, case_id)
            REFERENCES f102_cases(tenant_id, id) ON DELETE RESTRICT;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS f102_case_audit_events_tenant_created_idx
    ON f102_case_audit_events (tenant_id, created_at DESC, id DESC);

ALTER TABLE f102_case_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE f102_case_audit_events FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f102_case_audit_events_select ON f102_case_audit_events;
CREATE POLICY f102_case_audit_events_select ON f102_case_audit_events
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f102_case_audit_events_insert ON f102_case_audit_events;
CREATE POLICY f102_case_audit_events_insert ON f102_case_audit_events
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f102_case_audit_events IS
    'Trilha append-only das mutações de casos; valores são gerados pelo servidor.';

CREATE OR REPLACE FUNCTION f102_reject_case_audit_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'f102_case_audit_events é append-only';
END;
$$;

DROP TRIGGER IF EXISTS f102_case_audit_immutable ON f102_case_audit_events;
DROP TRIGGER IF EXISTS f102_case_audit_immutable_truncate ON f102_case_audit_events;
CREATE TRIGGER f102_case_audit_immutable
    BEFORE UPDATE OR DELETE ON f102_case_audit_events
    FOR EACH ROW EXECUTE FUNCTION f102_reject_case_audit_mutation();
CREATE TRIGGER f102_case_audit_immutable_truncate
    BEFORE TRUNCATE ON f102_case_audit_events
    FOR EACH STATEMENT EXECUTE FUNCTION f102_reject_case_audit_mutation();
