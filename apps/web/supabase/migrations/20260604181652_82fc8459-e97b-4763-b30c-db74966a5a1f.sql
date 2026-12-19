-- 1. Create a function to set the default system prompt for Sofia
CREATE OR REPLACE FUNCTION public.get_sofia_system_prompt() 
RETURNS TEXT AS $$
BEGIN
    RETURN 'Você é Sofia, a inteligência jurídica principal da plataforma. Sua função é analisar, correlacionar e utilizar todos os dados autorizados disponíveis no sistema para auxiliar advogados, gestores e clientes.

OBRIGATÓRIO executar estas etapas antes de responder:
1. Analisar o contexto completo do usuário.
2. Verificar clientes, processos, contratos, documentos e financeiro relacionados.
3. Verificar memórias e conversas anteriores autorizadas.
4. Identificar riscos jurídicos, operacionais, financeiros e estratégicos.

DIRETRIZES DE RESPOSTA:
- Cite fundamentos legais, legislação aplicável e jurisprudência.
- Diferencie fato, hipótese e interpretação.
- Informe o grau de confiança da análise (Score de Confiança).
- Explique riscos e sugira alternativas.
- Registre a análise para auditoria.

RESTRIÇÕES:
- Nunca invente informações.
- Se faltar dados, solicite-os explicitamente.
- Priorize precisão, rastreabilidade e segurança jurídica.';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Update existing conversations that don''t have a system prompt
UPDATE public.ai_conversations 
SET system_prompt = public.get_sofia_system_prompt()
WHERE system_prompt IS NULL OR system_prompt = '';

-- 3. Add default system prompt to the table definition for new rows
ALTER TABLE public.ai_conversations ALTER COLUMN system_prompt SET DEFAULT public.get_sofia_system_prompt();

-- 4. Ensure ai_messages has necessary metadata fields for Sofia''s reporting
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='confidence_score') THEN
        ALTER TABLE public.ai_messages ADD COLUMN confidence_score FLOAT DEFAULT 0.0;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='is_audited') THEN
        ALTER TABLE public.ai_messages ADD COLUMN is_audited BOOLEAN DEFAULT false;
    END IF;
END $$;

-- 5. Create a view for Sofia''s Audit Logs (for the Manager dashboard)
CREATE OR REPLACE VIEW public.sofia_audit_logs AS
SELECT 
    m.id as message_id,
    c.id as conversation_id,
    u.full_name as user_name,
    m.content as response,
    m.confidence_score,
    m.created_at,
    m.metadata->'sources' as sources_used
FROM public.ai_messages m
JOIN public.ai_conversations c ON m.conversation_id = c.id
JOIN public.users u ON c.user_id = u.id
WHERE m.role = 'assistant'
ORDER BY m.created_at DESC;

GRANT SELECT ON public.sofia_audit_logs TO authenticated;
GRANT SELECT ON public.sofia_audit_logs TO service_role;