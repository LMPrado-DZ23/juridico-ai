-- 1. GESTÃO DE TEMPLATES DE PDF
CREATE TABLE public.core_pdf_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    content_html TEXT NOT NULL, -- Template base com placeholders {{var}}
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.core_pdf_templates ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.core_pdf_templates TO authenticated;
GRANT ALL ON public.core_pdf_templates TO service_role;

CREATE POLICY "Users can manage company pdf templates" ON public.core_pdf_templates
    FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 2. RASTREABILIDADE DE GERAÇÃO (PDF Engine Audit)
CREATE TABLE public.core_pdf_generated (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    template_id UUID REFERENCES public.core_pdf_templates(id) ON DELETE SET NULL,
    vault_id UUID REFERENCES public.core_documents_vault(id),
    user_id UUID REFERENCES public.users(id),
    document_hash TEXT NOT NULL, -- SHA256 do PDF gerado
    generation_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.core_pdf_generated ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.core_pdf_generated TO authenticated;
GRANT ALL ON public.core_pdf_generated TO service_role;

CREATE POLICY "Users can view generated pdfs" ON public.core_pdf_generated
    FOR SELECT USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 3. ÍNDICES DE PERFORMANCE
CREATE INDEX idx_pdf_templates_company ON public.core_pdf_templates(company_id);
CREATE INDEX idx_pdf_generated_vault ON public.core_pdf_generated(vault_id);
CREATE INDEX idx_pdf_generated_hash ON public.core_pdf_generated(document_hash);

-- 4. TRIGGER DE UPDATED_AT
CREATE TRIGGER tr_core_pdf_templates_updated_at
    BEFORE UPDATE ON public.core_pdf_templates
    FOR EACH ROW EXECUTE FUNCTION public.handle_core_updated_at();
