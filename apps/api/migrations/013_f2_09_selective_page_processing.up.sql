-- F2-09: seleção por página entre camada de texto e OCR.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f201_pages_tenant_id_id_key'
    ) THEN
        ALTER TABLE f201_document_pages
            ADD CONSTRAINT f201_pages_tenant_id_id_key UNIQUE (tenant_id, id);
    END IF;
END $$;

ALTER TABLE f201_document_pages
    ADD COLUMN IF NOT EXISTS text_content text,
    ADD COLUMN IF NOT EXISTS text_source text
        CHECK (text_source IS NULL OR text_source IN ('text_layer', 'ocr', 'none')),
    ADD COLUMN IF NOT EXISTS ocr_confidence numeric(5, 4)
        CHECK (ocr_confidence IS NULL OR (ocr_confidence >= 0 AND ocr_confidence <= 1)),
    ADD COLUMN IF NOT EXISTS processed_at timestamptz,
    ADD COLUMN IF NOT EXISTS processing_error text;

CREATE TABLE IF NOT EXISTS f208_page_processing_jobs (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    page_id uuid NOT NULL,
    mode text NOT NULL CHECK (mode IN ('text_layer', 'ocr')),
    state text NOT NULL DEFAULT 'pending'
        CHECK (state IN ('pending', 'leased', 'completed', 'blocked_ocr', 'failed', 'cancelled')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    worker_id text,
    lease_until timestamptz,
    fencing_token bigint NOT NULL DEFAULT 0 CHECK (fencing_token >= 0),
    last_error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    CONSTRAINT f208_page_job_page_fk
        FOREIGN KEY (tenant_id, page_id)
        REFERENCES f201_document_pages(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT f208_page_job_page_unique UNIQUE (tenant_id, page_id),
    CONSTRAINT f208_page_job_tenant_id_unique UNIQUE (tenant_id, id)
);

CREATE INDEX IF NOT EXISTS f208_page_jobs_claim_idx
    ON f208_page_processing_jobs (tenant_id, state, lease_until, created_at);

ALTER TABLE f208_page_processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE f208_page_processing_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f208_page_jobs_select ON f208_page_processing_jobs;
CREATE POLICY f208_page_jobs_select ON f208_page_processing_jobs
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f208_page_jobs_insert ON f208_page_processing_jobs;
CREATE POLICY f208_page_jobs_insert ON f208_page_processing_jobs
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f208_page_jobs_update ON f208_page_processing_jobs;
CREATE POLICY f208_page_jobs_update ON f208_page_processing_jobs
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f201_pages_update ON f201_document_pages;
CREATE POLICY f201_pages_update ON f201_document_pages
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
