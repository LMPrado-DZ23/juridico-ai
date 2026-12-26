-- Legal Draft Templates
CREATE TABLE public.legal_draft_templates (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- Petição Inicial, Contestação, etc.
    content TEXT NOT NULL, -- Template with variables like {{cliente_nome}}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Legal Drafts (The generated pieces)
CREATE TABLE public.legal_drafts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    process_id UUID REFERENCES public.processes(id) ON DELETE SET NULL,
    template_id UUID REFERENCES public.legal_draft_templates(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    version INTEGER DEFAULT 1,
    status TEXT DEFAULT 'draft', -- draft, review, final
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Draft Versions
CREATE TABLE public.legal_draft_versions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    draft_id UUID NOT NULL REFERENCES public.legal_drafts(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_draft_templates TO authenticated;
GRANT ALL ON public.legal_draft_templates TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_drafts TO authenticated;
GRANT ALL ON public.legal_drafts TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_draft_versions TO authenticated;
GRANT ALL ON public.legal_draft_versions TO service_role;

-- RLS
ALTER TABLE public.legal_draft_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_draft_versions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage company legal draft templates" ON public.legal_draft_templates
    FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage company legal drafts" ON public.legal_drafts
    FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can view draft versions" ON public.legal_draft_versions
    FOR SELECT USING (draft_id IN (SELECT id FROM public.legal_drafts WHERE company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid())));

-- Triggers
CREATE TRIGGER update_legal_draft_templates_updated_at BEFORE UPDATE ON public.legal_draft_templates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_legal_drafts_updated_at BEFORE UPDATE ON public.legal_drafts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed some categories
INSERT INTO public.legal_draft_templates (company_id, name, category, content)
SELECT id, 'Petição Inicial - Danos Morais', 'Petição Inicial', 'EXCELENTÍSSIMO SENHOR DOUTOR JUIZ DE DIREITO DA ... VARA CÍVEL DA COMARCA DE ...\n\n{{cliente_nome}}, brasileiro(a), ...'
FROM public.companies LIMIT 1;
