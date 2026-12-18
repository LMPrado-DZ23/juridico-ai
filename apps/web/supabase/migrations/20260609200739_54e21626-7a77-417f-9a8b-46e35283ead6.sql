-- 1. GOVERNANÇA JURÍDICA (Biblioteca Jurídica)
ALTER TABLE public.core_legal_library 
ADD COLUMN IF NOT EXISTS subcategory TEXT,
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'draft', -- draft, pending_review, approved, deprecated
ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES public.users(id),
ADD COLUMN IF NOT EXISTS reviewer_id UUID REFERENCES public.users(id),
ADD COLUMN IF NOT EXISTS approver_id UUID REFERENCES public.users(id),
ADD COLUMN IF NOT EXISTS legal_base TEXT, -- Fundamentação legal/artigo
ADD COLUMN IF NOT EXISTS revision_history JSONB DEFAULT '[]';

-- 2. MOTOR DE SELEÇÃO DETERMINÍSTICO
-- Define quais cláusulas devem ser escolhidas com base no contexto
CREATE TABLE public.core_clause_selection_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    blueprint_id UUID NOT NULL REFERENCES public.core_contract_blueprints(id) ON DELETE CASCADE,
    clause_category TEXT NOT NULL,
    risk_profile TEXT NOT NULL, -- baixo, medio, alto
    required_clause_id UUID NOT NULL REFERENCES public.core_legal_library(id),
    priority INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- RLS para as novas regras
ALTER TABLE public.core_clause_selection_rules ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.core_clause_selection_rules TO authenticated;
GRANT ALL ON public.core_clause_selection_rules TO service_role;

CREATE POLICY "Company isolation selection rules" ON public.core_clause_selection_rules 
    FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 3. VERSIONAMENTO E AUDITORIA
-- Trigger de auditoria de alteração de status de aprovação
CREATE OR REPLACE FUNCTION public.handle_clause_approval_log()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.approval_status <> NEW.approval_status THEN
        NEW.revision_history = NEW.revision_history || jsonb_build_object(
            'from_status', OLD.approval_status,
            'to_status', NEW.approval_status,
            'changed_at', now(),
            'changed_by', auth.uid()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_core_library_approval_log
    BEFORE UPDATE ON public.core_legal_library
    FOR EACH ROW EXECUTE FUNCTION public.handle_clause_approval_log();

-- 4. ÍNDICES DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_library_approval ON public.core_legal_library(approval_status);
CREATE INDEX IF NOT EXISTS idx_selection_rules_context ON public.core_clause_selection_rules(blueprint_id, risk_profile);
