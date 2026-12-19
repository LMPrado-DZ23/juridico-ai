-- F2-02: fixa o tamanho de parte usado pela sessão para retomada determinística.
ALTER TABLE f202_upload_sessions
    ADD COLUMN IF NOT EXISTS part_size_bytes bigint NOT NULL DEFAULT 8388608
        CHECK (part_size_bytes BETWEEN 1024 AND 67108864);

COMMENT ON COLUMN f202_upload_sessions.part_size_bytes IS
    'Limite de bytes por parte decidido pelo servidor no início da sessão.';

DROP POLICY IF EXISTS f201_documents_update ON f201_documents;
CREATE POLICY f201_documents_update ON f201_documents
    FOR UPDATE USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
