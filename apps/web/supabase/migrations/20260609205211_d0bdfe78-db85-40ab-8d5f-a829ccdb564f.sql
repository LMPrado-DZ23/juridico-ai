-- Fix search_path for the new trigger function
ALTER FUNCTION public.prevent_modification() SET search_path = public;
ALTER FUNCTION public.check_usage_limits() SET search_path = public;

-- Fix the view to be security invoker
DROP VIEW IF EXISTS public.core_operational_health;
CREATE VIEW public.core_operational_health WITH (security_invoker = true) AS
SELECT 
    'Database'::text as component,
    (SELECT count(*) FROM public.core_audit_logs WHERE created_at > now() - interval '5 minutes') as recent_events,
    (SELECT count(*) FROM pg_stat_activity) as active_connections;

GRANT SELECT ON public.core_operational_health TO authenticated;
GRANT SELECT ON public.core_operational_health TO service_role;
