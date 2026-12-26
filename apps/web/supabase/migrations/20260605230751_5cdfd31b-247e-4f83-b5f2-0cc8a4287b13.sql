-- Drop existing functions to allow return type changes
DROP FUNCTION IF EXISTS public.match_jurisprudence(VECTOR(1536), FLOAT, INT);
DROP FUNCTION IF EXISTS public.match_legal_documents(VECTOR(1536), FLOAT, INT, UUID);

-- Jurisprudence table with vector support
CREATE TABLE IF NOT EXISTS public.jurisprudence_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    number TEXT,
    tribunal TEXT,
    subject TEXT,
    author TEXT,
    decision_date DATE,
    source_link TEXT,
    metadata JSONB DEFAULT '{}',
    embedding VECTOR(1536),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Legal Memory for Companies
CREATE TABLE IF NOT EXISTS public.ai_memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id),
    client_id UUID REFERENCES public.clients(id),
    process_id UUID REFERENCES public.processes(id),
    category TEXT CHECK (category IN ('precedent', 'strategy', 'client_history', 'approved_draft')),
    scope TEXT CHECK (scope IN ('company', 'user', 'process')),
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    metadata JSONB DEFAULT '{}',
    relevance_score FLOAT DEFAULT 1.0,
    last_accessed_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Function for matching jurisprudence
CREATE OR REPLACE FUNCTION public.match_jurisprudence(
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  number TEXT,
  tribunal TEXT,
  source_link TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    jd.id,
    jd.title,
    jd.content,
    jd.number,
    jd.tribunal,
    jd.source_link,
    1 - (jd.embedding <=> query_embedding) AS similarity
  FROM public.jurisprudence_documents jd
  WHERE 1 - (jd.embedding <=> query_embedding) > match_threshold
  ORDER BY jd.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Function for matching legal documents (Company Memory)
CREATE OR REPLACE FUNCTION public.match_legal_documents(
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT,
  p_company_id UUID
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  category TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    am.id,
    am.content,
    am.category,
    1 - (am.embedding <=> query_embedding) AS similarity
  FROM public.ai_memories am
  WHERE am.company_id = p_company_id
    AND 1 - (am.embedding <=> query_embedding) > match_threshold
  ORDER BY am.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- RLS and Grants
ALTER TABLE public.jurisprudence_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_memories ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.jurisprudence_documents TO authenticated;
GRANT ALL ON public.ai_memories TO authenticated;
GRANT ALL ON public.jurisprudence_documents TO service_role;
GRANT ALL ON public.ai_memories TO service_role;

-- Re-create policies (using DO block to check if exists or just dropping first)
DROP POLICY IF EXISTS "Allow all read for authenticated on jurisprudence" ON public.jurisprudence_documents;
CREATE POLICY "Allow all read for authenticated on jurisprudence" ON public.jurisprudence_documents FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage their company memories" ON public.ai_memories;
CREATE POLICY "Users can manage their company memories" ON public.ai_memories FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));
