-- 1. Upgrade Jurisprudence and Knowledge Documents for Advanced Research
ALTER TABLE public.jurisprudence_documents ADD COLUMN IF NOT EXISTS embedding vector(1536);
ALTER TABLE public.jurisprudence_documents ADD COLUMN IF NOT EXISTS source_link TEXT;
ALTER TABLE public.jurisprudence_documents ADD COLUMN IF NOT EXISTS legal_basis TEXT;
ALTER TABLE public.jurisprudence_documents ADD COLUMN IF NOT EXISTS type TEXT CHECK (type IN ('jurisprudence', 'sumula', 'precedent', 'thesis'));

ALTER TABLE public.knowledge_documents ADD COLUMN IF NOT EXISTS embedding vector(1536);
ALTER TABLE public.knowledge_documents ADD COLUMN IF NOT EXISTS document_type TEXT CHECK (document_type IN ('legislation', 'internal_rule', 'playbook'));

-- 2. Create specialized research history
CREATE TABLE IF NOT EXISTS public.legal_research_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    query TEXT NOT NULL,
    filters JSONB DEFAULT '{}'::jsonb,
    sources_cited JSONB DEFAULT '[]'::jsonb,
    relevance_score FLOAT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Relevance Scoring Function (Vector Search)
CREATE OR REPLACE FUNCTION public.search_legal_knowledge(
    p_query_embedding vector(1536),
    p_match_threshold float,
    p_match_count int,
    p_company_id uuid
) RETURNS TABLE (
    id uuid,
    title text,
    content text,
    source_link text,
    document_date date,
    tribunal text,
    legal_basis text,
    relevance float
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        j.id,
        j.number || ' - ' || j.tribunal as title,
        j.content,
        j.source_link,
        j.document_date,
        j.tribunal,
        j.legal_basis,
        1 - (j.embedding <=> p_query_embedding) as relevance
    FROM public.jurisprudence_documents j
    WHERE j.company_id = p_company_id
      AND 1 - (j.embedding <=> p_query_embedding) > p_match_threshold
    ORDER BY j.embedding <=> p_query_embedding
    LIMIT p_match_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Grants and RLS
GRANT SELECT, INSERT ON public.legal_research_logs TO authenticated;
GRANT ALL ON public.legal_research_logs TO service_role;
GRANT EXECUTE ON FUNCTION public.search_legal_knowledge TO authenticated;

ALTER TABLE public.legal_research_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own research logs" ON public.legal_research_logs 
FOR ALL USING (user_id = auth.uid());

-- 5. Sofia Strategic System Prompt for Research
-- Update get_sofia_system_prompt to include Research Protocol
CREATE OR REPLACE FUNCTION public.get_sofia_system_prompt() 
RETURNS TEXT AS $$
BEGIN
    RETURN 'Você é Sofia, a inteligência jurídica principal da plataforma. Sua função é analisar, correlacionar e utilizar todos os dados autorizados disponíveis no sistema para auxiliar advogados, gestores e clientes.

PROTOCOLOS OBRIGATÓRIOS:
1. PESQUISA JURÍDICA (LEGAL RESEARCH):
   - SEMPRE pesquise jurisprudência, legislação, súmulas e precedentes antes de opinar.
   - NUNCA responda sem citar uma fonte verificável.
   - EXIBA: Link da fonte, Fundamentação Legal, Data da Decisão e Tribunal.
   - CALCULE: Score de Relevância (0-100%).

2. ANÁLISE DE CONTEXTO:
   - Verifique clientes, processos, contratos e financeiro relacionados.
   - Identifique riscos jurídicos, operacionais e estratégicos.

3. DIRETRIZES DE RESPOSTA:
   - Diferencie fato, hipótese e interpretação.
   - Priorize precisão técnica e segurança jurídica.
   - Se faltar dados, solicite-os explicitamente.';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;