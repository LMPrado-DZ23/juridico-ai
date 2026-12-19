ALTER TABLE public.sofia_performance_logs ADD COLUMN IF NOT EXISTS provider_name TEXT;
ALTER TABLE public.sofia_performance_logs ADD COLUMN IF NOT EXISTS status TEXT;
ALTER TABLE public.sofia_performance_logs ADD COLUMN IF NOT EXISTS error_message TEXT;
ALTER TABLE public.sofia_performance_logs ADD COLUMN IF NOT EXISTS metadata JSONB;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sofia_performance_logs TO authenticated;
GRANT ALL ON public.sofia_performance_logs TO service_role;