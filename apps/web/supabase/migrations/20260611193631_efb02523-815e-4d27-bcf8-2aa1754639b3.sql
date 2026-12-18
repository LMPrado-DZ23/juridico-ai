-- Drop old functions to avoid signature conflicts
DROP FUNCTION IF EXISTS public.match_legal_vectors(vector, float, int);
DROP FUNCTION IF EXISTS public.match_jurisprudence(vector, float, int);
DROP FUNCTION IF EXISTS public.match_ai_memory(vector, float, int);

-- Enable pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Legal Base Table
CREATE TABLE IF NOT EXISTS public.legal_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL,
    number TEXT,
    year INTEGER,
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Legal Vectors
CREATE TABLE IF NOT EXISTS public.legal_vectors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES public.legal_base(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    embedding vector(1536),
    tokens INTEGER,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Jurisprudence
CREATE TABLE IF NOT EXISTS public.jurisprudence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tribunal TEXT NOT NULL,
    process_number TEXT NOT NULL,
    relator TEXT,
    date DATE NOT NULL,
    summary TEXT NOT NULL,
    full_text TEXT,
    tags TEXT[],
    embedding vector(1536),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Adjust ai_memory to Enterprise mode
ALTER TABLE public.ai_memory ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);
ALTER TABLE public.ai_memory ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE public.ai_memory ADD COLUMN IF NOT EXISTS embedding vector(1536);
ALTER TABLE public.ai_memory ADD COLUMN IF NOT EXISTS session_id TEXT;

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_base TO service_role;
GRANT SELECT ON public.legal_base TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_vectors TO service_role;
GRANT SELECT ON public.legal_vectors TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jurisprudence TO service_role;
GRANT SELECT ON public.jurisprudence TO authenticated;
GRANT ALL ON public.ai_memory TO service_role;
GRANT SELECT, INSERT ON public.ai_memory TO authenticated;

-- RLS
ALTER TABLE public.legal_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_vectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jurisprudence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_memory ENABLE ROW LEVEL SECURITY;

-- Drops to avoid policy already exists error
DROP POLICY IF EXISTS "Legal base is readable by authenticated_final" ON public.legal_base;
DROP POLICY IF EXISTS "Legal vectors are readable by authenticated_final" ON public.legal_vectors;
DROP POLICY IF EXISTS "Jurisprudence is readable by authenticated_final" ON public.jurisprudence;
DROP POLICY IF EXISTS "Users can manage their own AI memory_final" ON public.ai_memory;

CREATE POLICY "Legal base is readable by authenticated_final" ON public.legal_base FOR SELECT TO authenticated USING (true);
CREATE POLICY "Legal vectors are readable by authenticated_final" ON public.legal_vectors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Jurisprudence is readable by authenticated_final" ON public.jurisprudence FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can manage their own AI memory_final" ON public.ai_memory FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Match functions
CREATE OR REPLACE FUNCTION public.match_legal_vectors(
    query_embedding vector(1536),
    match_threshold float,
    match_count int
)
RETURNS TABLE (id UUID, parent_id UUID, content TEXT, similarity float, metadata JSONB)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT lv.id, lv.parent_id, lv.content, 1 - (lv.embedding <=> query_embedding) AS similarity, lv.metadata
    FROM public.legal_vectors lv
    WHERE 1 - (lv.embedding <=> query_embedding) > match_threshold
    ORDER BY lv.embedding <=> query_embedding LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.match_jurisprudence(
    query_embedding vector(1536),
    match_threshold float,
    match_count int
)
RETURNS TABLE (id UUID, tribunal TEXT, process_number TEXT, summary TEXT, similarity float)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT j.id, j.tribunal, j.process_number, j.summary, 1 - (j.embedding <=> query_embedding) AS similarity
    FROM public.jurisprudence j
    WHERE 1 - (j.embedding <=> query_embedding) > match_threshold
    ORDER BY j.embedding <=> query_embedding LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.match_ai_memory(
    query_embedding vector(1536),
    match_threshold float,
    match_count int
)
RETURNS TABLE (id UUID, content TEXT, similarity float, metadata JSONB)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT m.id, m.content, 1 - (m.embedding <=> query_embedding) AS similarity, m.metadata
    FROM public.ai_memory m
    WHERE 1 - (m.embedding <=> query_embedding) > match_threshold
    ORDER BY m.embedding <=> query_embedding LIMIT match_count;
END;
$$;
