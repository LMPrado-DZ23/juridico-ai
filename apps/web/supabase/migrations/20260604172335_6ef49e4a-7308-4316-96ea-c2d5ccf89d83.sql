-- 1. AI AGENTS CONFIGURATION
CREATE TABLE public.ai_agents (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL, -- Sofia Processual, Sofia Contratual, etc.
    code_name TEXT NOT NULL UNIQUE, -- processual, contratual, jurisprudence, drafting, financial, strategic
    description TEXT,
    system_prompt TEXT,
    capabilities JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. AI ANALYSES & OUTPUTS
CREATE TABLE public.ai_analyses (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    agent_id UUID NOT NULL REFERENCES public.ai_agents(id),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    analysis_type TEXT NOT NULL, -- 'summary', 'opinion', 'draft', 'strategy'
    status TEXT NOT NULL DEFAULT 'completed',
    trust_score DECIMAL(5,2), -- 0.00 to 100.00
    
    -- Contextual Links
    client_id UUID REFERENCES public.clients(id),
    process_id UUID REFERENCES public.processes(id),
    contract_id UUID REFERENCES public.contracts(id),
    
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. AI SOURCES (Transparency & Grounding)
CREATE TABLE public.ai_sources (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    analysis_id UUID NOT NULL REFERENCES public.ai_analyses(id) ON DELETE CASCADE,
    source_type TEXT NOT NULL, -- 'law', 'case_law', 'internal_doc', 'external_url'
    title TEXT NOT NULL,
    reference_url TEXT,
    content_excerpt TEXT,
    relevance_score DECIMAL(3,2),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. SEED AGENTS
INSERT INTO public.ai_agents (name, code_name, description, system_prompt, capabilities) VALUES
('Sofia Processual', 'processual', 'Especialista em acompanhamento e análise de processos judiciais.', 'Você é uma advogada especialista em direito processual...', '["summarize_process", "identify_risks", "predict_outcomes"]'),
('Sofia Contratual', 'contratual', 'Especialista em revisão e redação de contratos e minutas.', 'Você é uma advogada especialista em contratos...', '["review_clauses", "assess_risks", "generate_drafts"]'),
('Sofia Jurisprudência', 'jurisprudence', 'Especialista em pesquisa jurídica e precedentes dos tribunais.', 'Você é uma pesquisadora jurídica...', '["search_case_law", "match_precedents"]'),
('Sofia Peticionamento', 'drafting', 'Especialista em redação de peças processuais e recursos.', 'Você é uma redatora jurídica de elite...', '["generate_petition", "draft_appeal"]'),
('Sofia Financeira', 'financial', 'Especialista em análise de honorários, multas e fluxo de caixa jurídico.', 'Você é uma analista financeira para escritórios...', '["analyze_fees", "calc_penalties"]'),
('Sofia Estratégica', 'strategic', 'Especialista em inteligência de negócios e gestão de banca.', 'Você é uma consultora estratégica jurídica...', '["firm_growth", "risk_mitigation_strategy"]');

-- 5. GRANTS
GRANT SELECT ON public.ai_agents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_analyses TO authenticated;
GRANT SELECT, INSERT ON public.ai_sources TO authenticated;
GRANT ALL ON public.ai_agents TO service_role;
GRANT ALL ON public.ai_analyses TO service_role;
GRANT ALL ON public.ai_sources TO service_role;

-- 6. RLS
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_sources ENABLE ROW LEVEL SECURITY;

-- Agents are global (read-only for users)
CREATE POLICY "Everyone can view active agents" ON public.ai_agents FOR SELECT TO authenticated USING (is_active = true);

-- Analyses isolated by company
CREATE POLICY "Tenant isolation ai_analyses" ON public.ai_analyses FOR ALL TO authenticated 
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Sources linked to accessible analyses
CREATE POLICY "Tenant isolation ai_sources" ON public.ai_sources FOR SELECT TO authenticated
USING (analysis_id IN (SELECT id FROM public.ai_analyses WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())));
