
-- 1. Fix Function Search Path (SECURITY DEFINER functions should have a fixed search_path)
ALTER FUNCTION public.handle_new_user_provisioning() SET search_path = public;
ALTER FUNCTION public.get_contextual_memories(uuid, uuid, uuid, uuid, integer) SET search_path = public;
ALTER FUNCTION public.check_subscription_active(uuid) SET search_path = public;
ALTER FUNCTION public.get_bi_productivity_stats(date, date) SET search_path = public;
ALTER FUNCTION public.search_legal_knowledge(vector, double precision, integer, uuid) SET search_path = public;
ALTER FUNCTION public.get_bi_processes_distribution(text) SET search_path = public;
ALTER FUNCTION public.get_sofia_system_prompt() SET search_path = public;
ALTER FUNCTION public.handle_new_user_sync() SET search_path = public;
ALTER FUNCTION public.get_user_company_id() SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;
ALTER FUNCTION public.fn_log_contract_event() SET search_path = public;
ALTER FUNCTION public.fn_update_account_balance() SET search_path = public;
ALTER FUNCTION public.fn_log_process_event() SET search_path = public;
ALTER FUNCTION public.fn_seed_hearing_reminder() SET search_path = public;
ALTER FUNCTION public.get_lawyer_workload_summary() SET search_path = public;
ALTER FUNCTION public.get_bi_executive_summary(date, date) SET search_path = public;
ALTER FUNCTION public.fn_log_signature_audit() SET search_path = public;
ALTER FUNCTION public.seed_default_roles(uuid) SET search_path = public;
ALTER FUNCTION public.get_bi_financial_evolution(date, date) SET search_path = public;
ALTER FUNCTION public.fn_log_document_event() SET search_path = public;
ALTER FUNCTION public.core_get_document_evidence_chain(uuid) SET search_path = public;
ALTER FUNCTION public.get_bi_client_growth(date, date) SET search_path = public;
ALTER FUNCTION public.fn_log_client_event() SET search_path = public;
ALTER FUNCTION public.handle_clause_approval_log() SET search_path = public;
ALTER FUNCTION public.assign_permissions_to_role(uuid, text, text[]) SET search_path = public;
ALTER FUNCTION public.handle_signature_status_audit() SET search_path = public;
ALTER FUNCTION public.check_usage_limits() SET search_path = public;
ALTER FUNCTION public.check_usage_limits(uuid, text, integer) SET search_path = public;
ALTER FUNCTION public.log_finops_usage(text, text, numeric, text, uuid, jsonb) SET search_path = public;
ALTER FUNCTION public.get_bi_revenue_breakdown(text) SET search_path = public;

-- 2. Revoke public/authenticated execute from sensitive internal functions
-- Trigger functions and internal logic should not be directly callable by users
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_sync() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_provisioning() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_log_contract_event() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_update_account_balance() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_log_process_event() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_seed_hearing_reminder() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_log_signature_audit() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_log_document_event() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.fn_log_client_event() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.handle_clause_approval_log() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.handle_signature_status_audit() FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.seed_default_roles(uuid) FROM public, authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.assign_permissions_to_role(uuid, text, text[]) FROM public, authenticated, anon;

-- 3. Fix Overly Permissive RLS Policies
DROP POLICY IF EXISTS "Users view global plans" ON public.core_subscription_plans;
CREATE POLICY "Users view global plans" ON public.core_subscription_plans FOR SELECT TO authenticated USING (true);

ALTER TABLE public.core_subscription_plans ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.core_subscription_plans TO authenticated;

DROP POLICY IF EXISTS "System can view master subscriptions" ON public.master_subscriptions;
CREATE POLICY "Users view own company master subscription" ON public.master_subscriptions 
FOR SELECT TO authenticated 
USING (company_id = get_user_company_id());

ALTER TABLE public.master_subscriptions ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.master_subscriptions TO authenticated;
