-- F2-08: jobs de enumeração de páginas, distintos do processamento/OCR.
CREATE TABLE IF NOT EXISTS f207_page_inventory_jobs (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    document_id uuid NOT NULL,
    state text NOT NULL DEFAULT 'pending'
        CHECK (state IN ('pending', 'leased', 'completed', 'failed', 'cancelled')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    worker_id text,
    lease_until timestamptz,
    fencing_token bigint NOT NULL DEFAULT 0 CHECK (fencing_token >= 0),
    last_error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    CONSTRAINT f207_page_job_document_fk
        FOREIGN KEY (tenant_id, document_id)
        REFERENCES f201_documents(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT f207_page_job_document_unique UNIQUE (tenant_id, document_id),
    CONSTRAINT f207_page_job_tenant_id_unique UNIQUE (tenant_id, id)
);

CREATE INDEX IF NOT EXISTS f207_page_jobs_claim_idx
    ON f207_page_inventory_jobs (tenant_id, state, lease_until, created_at);

ALTER TABLE f207_page_inventory_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE f207_page_inventory_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f207_page_jobs_select ON f207_page_inventory_jobs;
CREATE POLICY f207_page_jobs_select ON f207_page_inventory_jobs
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f207_page_jobs_insert ON f207_page_inventory_jobs;
CREATE POLICY f207_page_jobs_insert ON f207_page_inventory_jobs
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f207_page_jobs_update ON f207_page_inventory_jobs;
CREATE POLICY f207_page_jobs_update ON f207_page_inventory_jobs
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
