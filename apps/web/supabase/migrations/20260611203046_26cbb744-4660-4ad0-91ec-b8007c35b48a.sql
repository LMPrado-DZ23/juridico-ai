-- Enable pgvector extension if not already enabled
CREATE EXTENSION IF NOT EXISTS vector;

-- Legal Documents table for structured legislative base
CREATE TABLE IF NOT EXISTS public.legal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  document_type TEXT NOT NULL, -- CF, Código, Estatuto, Lei Complementar, Lei Especial
  law_name TEXT NOT NULL,
  law_number TEXT,
  article TEXT, -- e.g., 'Art. 1', 'Art. 12-A'
  title TEXT, -- Chapter or Section title
  content TEXT NOT NULL,
  embedding VECTOR(1536), -- For OpenAI text-embedding-3-small
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for vector similarity search
CREATE INDEX idx_legal_docs_embedding ON public.legal_documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Full-text search index
CREATE INDEX idx_legal_docs_content_fts ON public.legal_documents USING GIN (to_tsvector('portuguese', content));

-- Enable RLS
ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT SELECT ON public.legal_documents TO authenticated, anon;
GRANT ALL ON public.legal_documents TO service_role;

-- Public read access
CREATE POLICY "Public legal documents are readable by everyone"
ON public.legal_documents FOR SELECT
TO authenticated, anon
USING (true);

-- Manageable only by service role (ingestion)
CREATE POLICY "Only service role can manage legal documents"
ON public.legal_documents FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Hybrid Search Function: Semantic + Keyword
CREATE OR REPLACE FUNCTION match_legal_documents (
  query_embedding VECTOR(1536),
  match_threshold FLOAT,
  match_count INT,
  query_text TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  law_name TEXT,
  article TEXT,
  content TEXT,
  similarity FLOAT,
  rank FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ld.id,
    ld.law_name,
    ld.article,
    ld.content,
    1 - (ld.embedding <=> query_embedding) AS similarity,
    ts_rank(to_tsvector('portuguese', ld.content), plainto_tsquery('portuguese', COALESCE(query_text, ''))) AS rank
  FROM public.legal_documents ld
  WHERE 1 - (ld.embedding <=> query_embedding) > match_threshold
  ORDER BY similarity DESC, rank DESC
  LIMIT match_count;
END;
$$;
