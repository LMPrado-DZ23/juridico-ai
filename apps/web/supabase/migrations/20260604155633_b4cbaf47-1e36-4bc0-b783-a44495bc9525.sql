-- 1. Document Categories
CREATE TABLE public.document_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(company_id, name)
);

-- 2. Enhance Documents table
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.document_categories(id) ON DELETE SET NULL;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS storage_id TEXT; -- Reference to Supabase Storage file id

-- 3. Document Versions (History)
CREATE TABLE public.document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER,
    storage_id TEXT,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_categories TO authenticated;
GRANT ALL ON public.document_categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_versions TO authenticated;
GRANT ALL ON public.document_versions TO service_role;

-- RLS
ALTER TABLE public.document_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation document_categories" ON public.document_categories 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation document_versions" ON public.document_versions 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- Audit Trigger for Documents
CREATE OR REPLACE FUNCTION public.fn_log_document_event()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_action TEXT;
    v_company_id UUID;
BEGIN
    v_user_id := auth.uid();
    v_company_id := COALESCE(NEW.company_id, OLD.company_id);
    
    IF (TG_OP = 'INSERT') THEN
        v_action := 'create';
    ELSIF (TG_OP = 'UPDATE') THEN
        v_action := 'edit';
    END IF;

    -- Auditoria
    INSERT INTO public.audit_logs (company_id, user_id, action, entity_name, entity_id, old_data, new_data)
    VALUES (v_company_id, v_user_id, v_action, 'documents', COALESCE(NEW.id, OLD.id), row_to_json(OLD), row_to_json(NEW));

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_log_document_event ON public.documents;
CREATE TRIGGER tr_log_document_event
AFTER INSERT OR UPDATE ON public.documents
FOR EACH ROW EXECUTE FUNCTION public.fn_log_document_event();

-- Storage RLS (Policies for objects bucket)
-- Note: These need to be run for the 'storage' schema
-- We assume the bucket is 'documents'
CREATE POLICY "authenticated_access" ON storage.objects FOR ALL TO authenticated 
USING (bucket_id = 'documents') WITH CHECK (bucket_id = 'documents');

-- INDEXES
CREATE INDEX idx_documents_category_id ON public.documents(category_id);
CREATE INDEX idx_document_versions_document_id ON public.document_versions(document_id);
