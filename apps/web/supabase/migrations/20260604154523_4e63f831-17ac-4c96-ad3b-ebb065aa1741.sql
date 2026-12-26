-- 1. Legal Entities (Detailed info for PF/PJ)
CREATE TABLE public.legal_entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('individual', 'company')),
    -- Individual (PF) fields
    cpf TEXT,
    rg TEXT,
    birth_date DATE,
    gender TEXT,
    nationality TEXT,
    marital_status TEXT,
    occupation TEXT,
    -- Company (PJ) fields
    cnpj TEXT,
    state_registration TEXT,
    municipal_registration TEXT,
    legal_name TEXT,
    trade_name TEXT,
    foundation_date DATE,
    -- Common fields
    contact_name TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ,
    UNIQUE(company_id, cpf),
    UNIQUE(company_id, cnpj)
);

-- 2. Update Clients table to reference Legal Entity
ALTER TABLE public.clients ADD COLUMN legal_entity_id UUID REFERENCES public.legal_entities(id) ON DELETE SET NULL;
ALTER TABLE public.clients ADD COLUMN status TEXT DEFAULT 'active';
ALTER TABLE public.clients ADD COLUMN category TEXT; -- Lead, Active, Former
ALTER TABLE public.clients ADD COLUMN source TEXT; -- Indication, Marketing, etc.

-- 3. Client Tags
CREATE TABLE public.client_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Client Timeline (History)
CREATE TABLE public.client_timeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    type TEXT NOT NULL, -- 'note', 'status_change', 'document_added', 'meeting', 'call'
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_entities TO authenticated;
GRANT ALL ON public.legal_entities TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_tags TO authenticated;
GRANT ALL ON public.client_tags TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_timeline TO authenticated;
GRANT ALL ON public.client_timeline TO service_role;

-- RLS
ALTER TABLE public.legal_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_timeline ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation legal_entities" ON public.legal_entities 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation client_tags" ON public.client_tags 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation client_timeline" ON public.client_timeline 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- UPDATED_AT TRIGGER
CREATE TRIGGER update_legal_entities_updated_at BEFORE UPDATE ON public.legal_entities FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- INDEXES
CREATE INDEX idx_legal_entities_company_id ON public.legal_entities(company_id);
CREATE INDEX idx_client_tags_client_id ON public.client_tags(client_id);
CREATE INDEX idx_client_timeline_client_id ON public.client_timeline(client_id);
CREATE INDEX idx_client_timeline_occurred_at ON public.client_timeline(occurred_at);
