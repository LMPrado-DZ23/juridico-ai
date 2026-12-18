-- 1. MODELOS MESTRES (Blueprints)
CREATE TABLE public.core_contract_blueprints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL, -- locacao, nda, etc
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. VERSIONAMENTO DE INTELIGÊNCIA
CREATE TABLE public.core_contract_blueprint_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blueprint_id UUID NOT NULL REFERENCES public.core_contract_blueprints(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    schema_definition JSONB NOT NULL, -- Definição da entrevista (perguntas, tipos)
    template_structure JSONB NOT NULL, -- Estrutura de montagem das cláusulas
    is_published BOOLEAN DEFAULT false,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. BIBLIOTECA JURÍDICA DZ23 (Cláusulas)
CREATE TABLE public.core_legal_library (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    risk_level TEXT NOT NULL DEFAULT 'baixo', -- baixo, medio, alto
    category TEXT NOT NULL, -- foro, lgpd, rescisao, etc
    tags TEXT[] DEFAULT '{}',
    is_standard BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. ESTADO DAS ENTREVISTAS
CREATE TABLE public.core_contract_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id),
    blueprint_id UUID NOT NULL REFERENCES public.core_contract_blueprints(id),
    blueprint_version_id UUID NOT NULL REFERENCES public.core_contract_blueprint_versions(id),
    status TEXT NOT NULL DEFAULT 'in_progress', -- in_progress, completed, abandoned
    collected_data JSONB DEFAULT '{}',
    conversation_history JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. FEEDBACK DE CLÁUSULAS (Machine Learning Loop)
CREATE TABLE public.core_clause_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    clause_id UUID REFERENCES public.core_legal_library(id),
    interview_id UUID REFERENCES public.core_contract_interviews(id),
    was_accepted BOOLEAN NOT NULL,
    user_comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- RLS E SEGURANÇA
ALTER TABLE public.core_contract_blueprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_contract_blueprint_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_legal_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_contract_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_clause_feedback ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.core_contract_blueprints TO authenticated;
GRANT ALL ON public.core_contract_blueprint_versions TO authenticated;
GRANT ALL ON public.core_legal_library TO authenticated;
GRANT ALL ON public.core_contract_interviews TO authenticated;
GRANT ALL ON public.core_clause_feedback TO authenticated;

GRANT ALL ON public.core_contract_blueprints TO service_role;
GRANT ALL ON public.core_contract_blueprint_versions TO service_role;
GRANT ALL ON public.core_legal_library TO service_role;
GRANT ALL ON public.core_contract_interviews TO service_role;
GRANT ALL ON public.core_clause_feedback TO service_role;

-- POLÍTICAS MULTI-EMPRESA
CREATE POLICY "Company isolation blueprints" ON public.core_contract_blueprints FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
CREATE POLICY "Company isolation versions" ON public.core_contract_blueprint_versions FOR ALL USING (blueprint_id IN (SELECT id FROM public.core_contract_blueprints WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())));
CREATE POLICY "Company isolation library" ON public.core_legal_library FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
CREATE POLICY "Company isolation interviews" ON public.core_contract_interviews FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
CREATE POLICY "Company isolation feedback" ON public.core_clause_feedback FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- ÍNDICES
CREATE INDEX idx_blueprints_category ON public.core_contract_blueprints(category);
CREATE INDEX idx_library_category ON public.core_legal_library(category);
CREATE INDEX idx_interviews_user ON public.core_contract_interviews(user_id);

-- TRIGGERS DE UPDATED_AT
CREATE TRIGGER tr_core_blueprints_updated_at BEFORE UPDATE ON public.core_contract_blueprints FOR EACH ROW EXECUTE FUNCTION public.handle_core_updated_at();
CREATE TRIGGER tr_core_library_updated_at BEFORE UPDATE ON public.core_legal_library FOR EACH ROW EXECUTE FUNCTION public.handle_core_updated_at();
CREATE TRIGGER tr_core_interviews_updated_at BEFORE UPDATE ON public.core_contract_interviews FOR EACH ROW EXECUTE FUNCTION public.handle_core_updated_at();
