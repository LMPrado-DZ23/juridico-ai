-- 1. Fix Function Search Paths
ALTER FUNCTION public.check_subscription_active(company_uuid uuid) SET search_path = public;
ALTER FUNCTION public.handle_new_user_provisioning() SET search_path = public;
ALTER FUNCTION public.get_sofia_system_prompt() SET search_path = public;
ALTER FUNCTION public.handle_new_user_sync() SET search_path = public;

-- 2. Recreate views with SECURITY INVOKER
-- Postgres 15+ supports security_invoker on views to enforce RLS

-- subscription_usage_stats
DROP VIEW IF EXISTS public.subscription_usage_stats;
CREATE VIEW public.subscription_usage_stats WITH (security_invoker = true) AS 
SELECT s.company_id,
    p.name AS plan_name,
    p.max_users,
    ( SELECT count(*) AS count FROM public.users WHERE (users.company_id = s.company_id)) AS current_users,
    p.max_ai_queries,
    ( SELECT count(*) AS count
           FROM public.ai_messages m
             JOIN public.ai_conversations c ON m.conversation_id = c.id
          WHERE c.company_id = s.company_id AND m.role = 'assistant' AND m.created_at >= date_trunc('month', now())) AS current_ai_queries
FROM public.subscriptions s
JOIN public.plans p ON s.plan_id = p.id;

-- core_public_signature_verify
DROP VIEW IF EXISTS public.core_public_signature_verify;
CREATE VIEW public.core_public_signature_verify WITH (security_invoker = true) AS 
SELECT s.id AS signature_id,
    s.signer_name,
    s.status,
    s.signed_at,
    s.signature_hash,
    v.name AS document_name,
    v.checksum_sha256 AS document_hash,
    c.name AS company_name
FROM public.core_signatures s
JOIN public.core_documents_vault v ON s.document_id = v.id
JOIN public.companies c ON s.company_id = c.id
WHERE s.status = 'signed';

-- core_expired_signatures_check
DROP VIEW IF EXISTS public.core_expired_signatures_check;
CREATE VIEW public.core_expired_signatures_check WITH (security_invoker = true) AS 
SELECT id,
    company_id,
    expires_at
FROM public.core_signatures
WHERE status = 'aguardando_assinatura' AND expires_at < now();

-- sofia_metrics_intelligence
DROP VIEW IF EXISTS public.sofia_metrics_intelligence;
CREATE VIEW public.sofia_metrics_intelligence WITH (security_invoker = true) AS 
SELECT company_id,
    count(*) AS total_queries,
    avg(confidence_score) AS avg_confidence,
    avg(latency_ms) AS avg_latency,
    sum(tokens_count) AS total_tokens,
    count(*) FILTER (WHERE feedback_status = 'useful') AS feedback_positive,
    count(*) FILTER (WHERE feedback_status = 'partial') AS feedback_neutral,
    count(*) FILTER (WHERE feedback_status = 'incorrect') AS feedback_negative
FROM public.ai_messages
WHERE role = 'assistant'
GROUP BY company_id;

-- sofia_theme_ranking
DROP VIEW IF EXISTS public.sofia_theme_ranking;
CREATE VIEW public.sofia_theme_ranking WITH (security_invoker = true) AS 
SELECT m.company_id,
    (source.value ->> 'type') AS theme,
    count(*) AS frequency
FROM public.ai_messages m,
LATERAL jsonb_array_elements(m.metadata -> 'sources') source(value)
WHERE m.role = 'assistant' AND (m.metadata -> 'sources') IS NOT NULL
GROUP BY m.company_id, (source.value ->> 'type')
ORDER BY count(*) DESC;

-- sofia_audit_logs
DROP VIEW IF EXISTS public.sofia_audit_logs;
CREATE VIEW public.sofia_audit_logs WITH (security_invoker = true) AS 
SELECT m.id AS message_id,
    c.id AS conversation_id,
    u.full_name AS user_name,
    m.content AS response,
    m.confidence_score,
    m.created_at,
    (m.metadata -> 'sources') AS sources_used
FROM public.ai_messages m
JOIN public.ai_conversations c ON m.conversation_id = c.id
JOIN public.users u ON c.user_id = u.id
WHERE m.role = 'assistant' AND c.company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
ORDER BY m.created_at DESC;

-- sofia_error_ranking
DROP VIEW IF EXISTS public.sofia_error_ranking;
CREATE VIEW public.sofia_error_ranking WITH (security_invoker = true) AS 
SELECT company_id,
    content AS response_content,
    feedback_comment AS error_reason,
    created_at
FROM public.ai_messages
WHERE feedback_status = 'incorrect'
ORDER BY created_at DESC;

-- beta_usage_dashboard
DROP VIEW IF EXISTS public.beta_usage_dashboard;
CREATE VIEW public.beta_usage_dashboard WITH (security_invoker = true) AS 
SELECT company_id,
    module,
    count(*) AS total_actions,
    count(DISTINCT user_id) AS active_users,
    avg(duration_ms) AS avg_response_time,
    count(error_message) FILTER (WHERE error_message IS NOT NULL) AS error_count
FROM public.user_activity_logs
GROUP BY company_id, module;

-- finops_dashboard
DROP VIEW IF EXISTS public.finops_dashboard;
CREATE VIEW public.finops_dashboard WITH (security_invoker = true) AS 
SELECT company_id,
    sum(cost_estimated) AS total_cost,
    sum(cost_estimated) FILTER (WHERE provider = 'openai') AS ai_cost,
    sum(cost_estimated) FILTER (WHERE provider = 'whatsapp') AS messaging_cost,
    sum(cost_estimated) FILTER (WHERE provider = 'ocr') AS ocr_cost,
    sum(cost_estimated) FILTER (WHERE provider = 'signature') AS signature_cost,
    count(DISTINCT user_id) AS active_users,
    (sum(cost_estimated) / NULLIF(count(DISTINCT user_id), 0))::numeric AS cost_per_user
FROM public.finops_usage_logs
WHERE created_at >= date_trunc('month', now())
GROUP BY company_id;

-- Grant permissions back individually
GRANT SELECT ON public.subscription_usage_stats TO authenticated;
GRANT SELECT ON public.core_public_signature_verify TO authenticated;
GRANT SELECT ON public.core_expired_signatures_check TO authenticated;
GRANT SELECT ON public.sofia_metrics_intelligence TO authenticated;
GRANT SELECT ON public.sofia_theme_ranking TO authenticated;
GRANT SELECT ON public.sofia_audit_logs TO authenticated;
GRANT SELECT ON public.sofia_error_ranking TO authenticated;
GRANT SELECT ON public.beta_usage_dashboard TO authenticated;
GRANT SELECT ON public.finops_dashboard TO authenticated;

GRANT SELECT ON public.subscription_usage_stats TO service_role;
GRANT SELECT ON public.core_public_signature_verify TO service_role;
GRANT SELECT ON public.core_expired_signatures_check TO service_role;
GRANT SELECT ON public.sofia_metrics_intelligence TO service_role;
GRANT SELECT ON public.sofia_theme_ranking TO service_role;
GRANT SELECT ON public.sofia_audit_logs TO service_role;
GRANT SELECT ON public.sofia_error_ranking TO service_role;
GRANT SELECT ON public.beta_usage_dashboard TO service_role;
GRANT SELECT ON public.finops_dashboard TO service_role;
