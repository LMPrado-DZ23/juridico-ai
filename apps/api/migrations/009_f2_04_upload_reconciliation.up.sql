-- F2-04: reserva transacional de quota e fila de reconciliação/cleanup.
ALTER TABLE f202_upload_sessions
    ADD COLUMN IF NOT EXISTS quota_released_at timestamptz;

CREATE TABLE IF NOT EXISTS f204_upload_quotas (
    tenant_id uuid PRIMARY KEY REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    max_bytes bigint NOT NULL CHECK (max_bytes > 0),
    max_files integer NOT NULL CHECK (max_files > 0),
    reserved_bytes bigint NOT NULL DEFAULT 0 CHECK (reserved_bytes >= 0),
    reserved_files integer NOT NULL DEFAULT 0 CHECK (reserved_files >= 0),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS f204_upload_cleanup_tasks (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    session_id uuid NOT NULL,
    storage_backend text NOT NULL CHECK (storage_backend IN ('local', 's3')),
    storage_key text NOT NULL,
    provider_upload_id text,
    state text NOT NULL DEFAULT 'pending'
        CHECK (state IN ('pending', 'processing', 'completed', 'failed')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    last_error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    CONSTRAINT f204_cleanup_session_unique UNIQUE (tenant_id, session_id)
);

CREATE INDEX IF NOT EXISTS f204_cleanup_pending_idx
    ON f204_upload_cleanup_tasks (tenant_id, state, created_at);

ALTER TABLE f204_upload_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE f204_upload_quotas FORCE ROW LEVEL SECURITY;
ALTER TABLE f204_upload_cleanup_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE f204_upload_cleanup_tasks FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f204_upload_quotas_select ON f204_upload_quotas;
CREATE POLICY f204_upload_quotas_select ON f204_upload_quotas
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f204_upload_quotas_insert ON f204_upload_quotas;
CREATE POLICY f204_upload_quotas_insert ON f204_upload_quotas
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f204_upload_quotas_update ON f204_upload_quotas;
CREATE POLICY f204_upload_quotas_update ON f204_upload_quotas
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f204_upload_cleanup_select ON f204_upload_cleanup_tasks;
CREATE POLICY f204_upload_cleanup_select ON f204_upload_cleanup_tasks
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f204_upload_cleanup_insert ON f204_upload_cleanup_tasks;
CREATE POLICY f204_upload_cleanup_insert ON f204_upload_cleanup_tasks
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f204_upload_cleanup_update ON f204_upload_cleanup_tasks;
CREATE POLICY f204_upload_cleanup_update ON f204_upload_cleanup_tasks
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f204_upload_quotas IS
    'Quota reservada no início da sessão; contadores nunca vêm do navegador.';
COMMENT ON TABLE f204_upload_cleanup_tasks IS
    'Outbox idempotente para remover artefatos e abortar multipart expirado.';
