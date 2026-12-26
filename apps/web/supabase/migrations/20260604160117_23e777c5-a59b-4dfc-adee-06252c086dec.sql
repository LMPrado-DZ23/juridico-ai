-- 1. Contract Templates
CREATE TABLE public.contract_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- 'Honorários', 'Consultoria', 'Correspondência', 'Acordo', 'Procuração', 'Prestação de Serviços'
    content TEXT NOT NULL, -- HTML/Markdown content with placeholders
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ,
    UNIQUE(company_id, name)
);

-- 2. Enhance Contracts
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES public.contract_templates(id) ON DELETE SET NULL;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS metadata JSONB; -- Store dynamic variables values

-- 3. Contract History (Versioning & Audit)
CREATE TABLE public.contract_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_templates TO authenticated;
GRANT ALL ON public.contract_templates TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_history TO authenticated;
GRANT ALL ON public.contract_history TO service_role;

-- RLS
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contract_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation contract_templates" ON public.contract_templates 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation contract_history" ON public.contract_history 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- Audit Trigger for Contracts
CREATE OR REPLACE FUNCTION public.fn_log_contract_event()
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
    VALUES (v_company_id, v_user_id, v_action, 'contracts', COALESCE(NEW.id, OLD.id), row_to_json(OLD), row_to_json(NEW));

    -- Automated history entry if content changed
    IF (TG_OP = 'UPDATE' AND NEW.content <> OLD.content) THEN
        INSERT INTO public.contract_history (company_id, contract_id, version, content, created_by)
        VALUES (v_company_id, NEW.id, COALESCE(NEW.version, 1), NEW.content, v_user_id);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_log_contract_event ON public.contracts;
CREATE TRIGGER tr_log_contract_event
AFTER INSERT OR UPDATE ON public.contracts
FOR EACH ROW EXECUTE FUNCTION public.fn_log_contract_event();

-- INDEXES
CREATE INDEX idx_contracts_client_id ON public.contracts(client_id);
CREATE INDEX idx_contracts_process_id ON public.contracts(process_id);
CREATE INDEX idx_contract_history_contract_id ON public.contract_history(contract_id);
