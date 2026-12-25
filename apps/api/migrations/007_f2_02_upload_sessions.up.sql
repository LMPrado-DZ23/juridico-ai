-- F2-02: sessões multipart tenant-scoped; o adaptador de objeto local usa as
-- chaves geradas pelo servidor e não aceita caminho fornecido pelo navegador.
ALTER TABLE f201_documents
    ADD COLUMN IF NOT EXISTS storage_key text,
    ADD COLUMN IF NOT EXISTS server_sha256 text,
    ADD COLUMN IF NOT EXISTS completed_at timestamptz;

CREATE TABLE IF NOT EXISTS f202_upload_sessions (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    case_id uuid NOT NULL,
    document_id uuid NOT NULL,
    original_name text NOT NULL CHECK (length(trim(original_name)) BETWEEN 1 AND 255),
    declared_size_bytes bigint NOT NULL CHECK (declared_size_bytes >= 0),
    total_parts integer NOT NULL CHECK (total_parts BETWEEN 1 AND 100000),
    idempotency_key text NOT NULL CHECK (length(trim(idempotency_key)) BETWEEN 16 AND 255),
    storage_key text NOT NULL CHECK (length(trim(storage_key)) BETWEEN 1 AND 500),
    state text NOT NULL CHECK (state IN ('initiated', 'uploading', 'completed', 'expired', 'cancelled')),
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    CONSTRAINT f202_upload_case_tenant_fk
        FOREIGN KEY (tenant_id, case_id) REFERENCES f102_cases(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT f202_upload_document_tenant_fk
        FOREIGN KEY (tenant_id, document_id) REFERENCES f201_documents(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT f202_upload_idempotency_unique UNIQUE (tenant_id, idempotency_key)
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f202_upload_sessions_tenant_id_id_key'
    ) THEN
        ALTER TABLE f202_upload_sessions ADD CONSTRAINT f202_upload_sessions_tenant_id_id_key
            UNIQUE (tenant_id, id);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS f202_upload_parts (
    session_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    part_number integer NOT NULL CHECK (part_number BETWEEN 1 AND 100000),
    size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
    sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (session_id, part_number),
    CONSTRAINT f202_part_session_tenant_fk
        FOREIGN KEY (tenant_id, session_id) REFERENCES f202_upload_sessions(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT f202_part_tenant_fk
        FOREIGN KEY (tenant_id) REFERENCES f102_tenants(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS f202_upload_sessions_case_idx
    ON f202_upload_sessions (tenant_id, case_id, created_at DESC);
CREATE INDEX IF NOT EXISTS f202_upload_parts_tenant_idx
    ON f202_upload_parts (tenant_id, session_id, part_number);

ALTER TABLE f202_upload_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE f202_upload_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE f202_upload_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE f202_upload_parts FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f202_upload_sessions_select ON f202_upload_sessions;
CREATE POLICY f202_upload_sessions_select ON f202_upload_sessions
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f202_upload_sessions_insert ON f202_upload_sessions;
CREATE POLICY f202_upload_sessions_insert ON f202_upload_sessions
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f202_upload_sessions_update ON f202_upload_sessions;
CREATE POLICY f202_upload_sessions_update ON f202_upload_sessions
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f202_upload_parts_select ON f202_upload_parts;
CREATE POLICY f202_upload_parts_select ON f202_upload_parts
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f202_upload_parts_insert ON f202_upload_parts;
CREATE POLICY f202_upload_parts_insert ON f202_upload_parts
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f202_upload_sessions IS
    'F2-02 sessão multipart; idempotência e tenant são decididos no servidor.';
