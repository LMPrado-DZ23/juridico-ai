-- 1. Ampliação do Esquema de Mensagens para Feedback
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='feedback_status') THEN
        ALTER TABLE public.ai_messages ADD COLUMN feedback_status TEXT CHECK (feedback_status IN ('useful', 'partial', 'incorrect'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='feedback_comment') THEN
        ALTER TABLE public.ai_messages ADD COLUMN feedback_comment TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='latency_ms') THEN
        ALTER TABLE public.ai_messages ADD COLUMN latency_ms INTEGER;
    END IF;
END $$;

-- 2. View de Inteligência de Métricas Sofia
CREATE OR REPLACE VIEW public.sofia_metrics_intelligence AS
SELECT 
    company_id,
    COUNT(*) as total_queries,
    AVG(confidence_score) as avg_confidence,
    AVG(latency_ms) as avg_latency,
    SUM(tokens_count) as total_tokens,
    COUNT(*) FILTER (WHERE feedback_status = 'useful') as feedback_positive,
    COUNT(*) FILTER (WHERE feedback_status = 'partial') as feedback_neutral,
    COUNT(*) FILTER (WHERE feedback_status = 'incorrect') as feedback_negative
FROM public.ai_messages
WHERE role = 'assistant'
GROUP BY company_id;

-- 3. View de Ranking de Temas (baseado em metadados de fontes)
CREATE OR REPLACE VIEW public.sofia_theme_ranking AS
SELECT 
    company_id,
    source->>'type' as theme,
    COUNT(*) as frequency
FROM public.ai_messages m,
LATERAL jsonb_array_elements(m.metadata->'sources') as source
WHERE m.role = 'assistant' AND m.metadata->'sources' IS NOT NULL
GROUP BY company_id, theme
ORDER BY frequency DESC;

-- 4. View de Ranking de Erros (mensagens marcadas como incorretas)
CREATE OR REPLACE VIEW public.sofia_error_ranking AS
SELECT 
    company_id,
    content as response_content,
    feedback_comment as error_reason,
    created_at
FROM public.ai_messages
WHERE feedback_status = 'incorrect'
ORDER BY created_at DESC;

GRANT SELECT ON public.sofia_metrics_intelligence TO authenticated;
GRANT SELECT ON public.sofia_theme_ranking TO authenticated;
GRANT SELECT ON public.sofia_error_ranking TO authenticated;