-- Jurisprudence Documents (Case Law)
CREATE TABLE public.jurisprudence_documents (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    tribunal TEXT NOT NULL, -- STF, STJ, TJSP, etc.
    document_date DATE NOT NULL,
    class TEXT, -- Apelação, Habeas Corpus, etc.
    subject TEXT, -- Direito Civil, Penal, etc.
    number TEXT, -- Process number
    reporter TEXT, -- Relator
    summary TEXT, -- Ementa
    content TEXT, -- Full decision text
    category TEXT, -- User-defined or system category
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Jurisprudence Favorites
CREATE TABLE public.jurisprudence_favorites (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    document_id UUID NOT NULL REFERENCES public.jurisprudence_documents(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Jurisprudence Search History
CREATE TABLE public.jurisprudence_history (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    query TEXT, -- Search keywords
    filters JSONB, -- Applied filters (tribunal, date range, etc.)
    results_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jurisprudence_documents TO authenticated;
GRANT ALL ON public.jurisprudence_documents TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.jurisprudence_favorites TO authenticated;
GRANT ALL ON public.jurisprudence_favorites TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.jurisprudence_history TO authenticated;
GRANT ALL ON public.jurisprudence_history TO service_role;

-- RLS
ALTER TABLE public.jurisprudence_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jurisprudence_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jurisprudence_history ENABLE ROW LEVEL SECURITY;

-- Policies for Jurisprudence Documents
CREATE POLICY "Users can view jurisprudence documents from their company" 
ON public.jurisprudence_documents FOR SELECT 
USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage jurisprudence documents from their company" 
ON public.jurisprudence_documents FOR ALL 
WITH CHECK (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Policies for Favorites
CREATE POLICY "Users can manage their own favorites" 
ON public.jurisprudence_favorites FOR ALL 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

-- Policies for History
CREATE POLICY "Users can view their own history" 
ON public.jurisprudence_history FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own history" 
ON public.jurisprudence_history FOR ALL 
WITH CHECK (user_id = auth.uid());

-- Triggers for updated_at
CREATE TRIGGER update_jurisprudence_documents_updated_at 
BEFORE UPDATE ON public.jurisprudence_documents 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_jurisprudence_docs_company ON public.jurisprudence_documents(company_id);
CREATE INDEX idx_jurisprudence_docs_tribunal ON public.jurisprudence_documents(tribunal);
CREATE INDEX idx_jurisprudence_docs_date ON public.jurisprudence_documents(document_date);
CREATE INDEX idx_jurisprudence_favorites_user ON public.jurisprudence_favorites(user_id);
CREATE INDEX idx_jurisprudence_history_user ON public.jurisprudence_history(user_id);
