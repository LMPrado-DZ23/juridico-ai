-- OCR Processing Logs
CREATE TABLE public.ocr_processing_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    file_type TEXT,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Extracted Data from Documents
CREATE TABLE public.document_extractions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
    extraction_type TEXT NOT NULL, -- RG, CPF, CNH, Contract, Petition, etc.
    extracted_data JSONB NOT NULL, -- {name: "...", cpf: "...", etc.}
    confidence_score FLOAT,
    is_validated BOOLEAN DEFAULT false,
    validated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Suggestions for Automatic Registration
CREATE TABLE public.ocr_suggestions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    extraction_id UUID NOT NULL REFERENCES public.document_extractions(id) ON DELETE CASCADE,
    target_entity TEXT NOT NULL, -- client, process
    suggested_data JSONB NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ocr_processing_logs TO authenticated;
GRANT ALL ON public.ocr_processing_logs TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_extractions TO authenticated;
GRANT ALL ON public.document_extractions TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ocr_suggestions TO authenticated;
GRANT ALL ON public.ocr_suggestions TO service_role;

-- RLS
ALTER TABLE public.ocr_processing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ocr_suggestions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view company OCR logs" ON public.ocr_processing_logs
    FOR SELECT USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage company OCR logs" ON public.ocr_processing_logs
    FOR ALL WITH CHECK (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage company document extractions" ON public.document_extractions
    FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage company OCR suggestions" ON public.ocr_suggestions
    FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Triggers
CREATE TRIGGER update_ocr_processing_logs_updated_at BEFORE UPDATE ON public.ocr_processing_logs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_document_extractions_updated_at BEFORE UPDATE ON public.document_extractions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
