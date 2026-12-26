-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Legal Sources Table
CREATE TABLE IF NOT EXISTS public.legal_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- STF, STJ, TST, CNJ, Legislação Federal, etc
  base_url TEXT,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Jurisprudence Documents Table
CREATE TABLE IF NOT EXISTS public.jurisprudence_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES public.legal_sources(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tribunal TEXT,
  relator TEXT,
  date_published DATE,
  document_type TEXT, -- Súmula, Acórdão, Tema Repetitivo
  external_link TEXT,
  version INTEGER DEFAULT 1,
  metadata JSONB DEFAULT '{}'::jsonb,
  embedding vector(1536), -- OpenAI Ada-002 size
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Legal Documents (Internal Knowledge/Office Memory)
CREATE TABLE IF NOT EXISTS public.legal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  doc_category TEXT, -- Petição Inicial, Contestação, Parecer, Contrato
  is_approved_template BOOLEAN DEFAULT false,
  embedding vector(1536),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. Semantic Search Function
CREATE OR REPLACE FUNCTION match_jurisprudence (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  filter_tribunal text DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  tribunal TEXT,
  external_link TEXT,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    jd.id,
    jd.title,
    jd.content,
    jd.tribunal,
    jd.external_link,
    1 - (jd.embedding <=> query_embedding) AS similarity
  FROM jurisprudence_documents jd
  WHERE (filter_tribunal IS NULL OR jd.tribunal = filter_tribunal)
    AND 1 - (jd.embedding <=> query_embedding) > match_threshold
  ORDER BY jd.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- 6. Indices for Performance
CREATE INDEX ON public.jurisprudence_documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX ON public.legal_documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- 7. Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_sources TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jurisprudence_documents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_documents TO authenticated;
GRANT ALL ON public.legal_sources TO service_role;
GRANT ALL ON public.jurisprudence_documents TO service_role;
GRANT ALL ON public.legal_documents TO service_role;

-- 8. RLS
ALTER TABLE public.legal_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jurisprudence_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on legal sources" ON public.legal_sources FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow read on jurisprudence" ON public.jurisprudence_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can manage their company legal docs" ON public.legal_documents
  FOR ALL TO authenticated USING (auth.uid() IN (SELECT id FROM public.users WHERE company_id = legal_documents.company_id));

-- 9. Seed Initial Sources
INSERT INTO public.legal_sources (name, description) VALUES
  ('STF', 'Supremo Tribunal Federal'),
  ('STJ', 'Superior Tribunal de Justiça'),
  ('TST', 'Tribunal Superior do Trabalho'),
  ('CNJ', 'Conselho Nacional de Justiça'),
  ('Legislação Federal', 'Planalto / Senado / Câmara')
ON CONFLICT DO NOTHING;
