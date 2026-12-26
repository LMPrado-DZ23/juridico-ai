-- F2-01: inventário tenant-scoped de arquivos e páginas.
CREATE TABLE IF NOT EXISTS f201_documents (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    case_id uuid NOT NULL,
    original_name text NOT NULL CHECK (length(trim(original_name)) BETWEEN 1 AND 255),
    status text NOT NULL CHECK (status IN ('aceito', 'enumerado', 'falhou', 'ilegivel')),
    size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT f201_documents_case_tenant_fk
        FOREIGN KEY (tenant_id, case_id) REFERENCES f102_cases(tenant_id, id) ON DELETE RESTRICT
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'f201_documents_tenant_id_id_key'
    ) THEN
        ALTER TABLE f201_documents ADD CONSTRAINT f201_documents_tenant_id_id_key
            UNIQUE (tenant_id, id);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS f201_document_pages (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES f102_tenants(id) ON DELETE RESTRICT,
    document_id uuid NOT NULL,
    page_number integer NOT NULL CHECK (page_number > 0),
    status text NOT NULL CHECK (status IN ('pendente', 'processando', 'pronta', 'falhou', 'ilegivel')),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT f201_pages_document_tenant_fk
        FOREIGN KEY (tenant_id, document_id) REFERENCES f201_documents(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT f201_pages_document_number_unique UNIQUE (document_id, page_number)
);

CREATE INDEX IF NOT EXISTS f201_documents_case_idx
    ON f201_documents (tenant_id, case_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS f201_pages_document_status_idx
    ON f201_document_pages (tenant_id, document_id, status, page_number);

ALTER TABLE f201_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE f201_documents FORCE ROW LEVEL SECURITY;
ALTER TABLE f201_document_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE f201_document_pages FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS f201_documents_select ON f201_documents;
CREATE POLICY f201_documents_select ON f201_documents
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f201_pages_select ON f201_document_pages;
CREATE POLICY f201_pages_select ON f201_document_pages
    FOR SELECT USING (tenant_id = current_setting('app.tenant_id', true)::uuid);

DROP POLICY IF EXISTS f201_documents_insert ON f201_documents;
CREATE POLICY f201_documents_insert ON f201_documents
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
DROP POLICY IF EXISTS f201_pages_insert ON f201_document_pages;
CREATE POLICY f201_pages_insert ON f201_document_pages
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

COMMENT ON TABLE f201_documents IS
    'F2-01 inventário de arquivos; a identidade e o tenant vêm do contexto do servidor.';
COMMENT ON TABLE f201_document_pages IS
    'F2-01 inventário de páginas; processamento parcial é explícito por estado.';
