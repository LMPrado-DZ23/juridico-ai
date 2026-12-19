-- F2-06: job de extração ZIP com lease, fencing token e quota de saída.
ALTER TABLE f204_upload_quotas
    ADD COLUMN IF NOT EXISTS reserved_extraction_bytes bigint NOT NULL DEFAULT 0
        CHECK (reserved_extraction_bytes >= 0),
    ADD COLUMN IF NOT EXISTS reserved_extraction_files integer NOT NULL DEFAULT 0
        CHECK (reserved_extraction_files >= 0);

CREATE TABLE IF NOT EXISTS f205_zip_jobs (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    session_id uuid NOT NULL,
    source_storage_key text NOT NULL,
    state text NOT NULL DEFAULT 'pending'
        CHECK (state IN ('pending', 'leased', 'completed', 'failed', 'cancelled')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    worker_id text,
    lease_until timestamptz,
    fencing_token bigint NOT NULL DEFAULT 0 CHECK (fencing_token >= 0),
    reserved_bytes bigint NOT NULL DEFAULT 0 CHECK (reserved_bytes >= 0),
    reserved_files integer NOT NULL DEFAULT 0 CHECK (reserved_files >= 0),
    last_error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    CONSTRAINT f205_zip_job_session_fk
        FOREIGN KEY (tenant_id, session_id)
        REFERENCES f202_upload_sessions(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT f205_zip_job_session_unique UNIQUE (tenant_id, session_id)
);

CREATE INDEX IF NOT EXISTS f205_zip_jobs_claim_idx
    ON f205_zip_jobs (tenant_id, state, lease_until, created_at);

ALTER TABLE f205_zip_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE f205_zip_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f205_zip_jobs_select ON f205_zip_jobs;
CREATE POLICY f205_zip_jobs_select ON f205_zip_jobs
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f205_zip_jobs_insert ON f205_zip_jobs;
CREATE POLICY f205_zip_jobs_insert ON f205_zip_jobs
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f205_zip_jobs_update ON f205_zip_jobs;
CREATE POLICY f205_zip_jobs_update ON f205_zip_jobs
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f205_zip_jobs IS
    'Job ZIP tenant-scoped; publicação exige fencing_token vigente.';
