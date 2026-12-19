-- F2-07: manifesto tenant-scoped das entradas extraídas de ZIP.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f205_zip_jobs_tenant_id_id_key'
    ) THEN
        ALTER TABLE f205_zip_jobs
            ADD CONSTRAINT f205_zip_jobs_tenant_id_id_key UNIQUE (tenant_id, id);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS f206_zip_entries (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    job_id uuid NOT NULL,
    document_id uuid NOT NULL,
    entry_name text NOT NULL CHECK (length(trim(entry_name)) BETWEEN 1 AND 500),
    extracted_path text NOT NULL CHECK (length(trim(extracted_path)) BETWEEN 1 AND 1000),
    size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
    state text NOT NULL DEFAULT 'ready' CHECK (state IN ('ready', 'failed')),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT f206_entry_job_fk FOREIGN KEY (tenant_id, job_id)
        REFERENCES f205_zip_jobs(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT f206_entry_document_fk
        FOREIGN KEY (tenant_id, document_id) REFERENCES f201_documents(tenant_id, id)
        ON DELETE CASCADE,
    CONSTRAINT f206_entry_unique UNIQUE (tenant_id, job_id, entry_name)
);

CREATE INDEX IF NOT EXISTS f206_zip_entries_document_idx
    ON f206_zip_entries (tenant_id, document_id, entry_name);

ALTER TABLE f206_zip_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE f206_zip_entries FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f206_zip_entries_select ON f206_zip_entries;
CREATE POLICY f206_zip_entries_select ON f206_zip_entries
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f206_zip_entries_insert ON f206_zip_entries;
CREATE POLICY f206_zip_entries_insert ON f206_zip_entries
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f206_zip_entries IS
    'Manifesto publicado somente depois da extração segura e antes do job ser concluído.';
