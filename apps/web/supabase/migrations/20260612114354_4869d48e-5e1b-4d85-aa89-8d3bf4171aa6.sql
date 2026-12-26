-- Ensure performance logs table exists for failover reports
CREATE TABLE IF NOT EXISTS public.sofia_performance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id),
    provider_name TEXT NOT NULL,
    status TEXT NOT NULL, -- 'success', 'error'
    latency_ms INTEGER NOT NULL,
    tokens_used INTEGER DEFAULT 0,
    error_message TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

GRANT ALL ON public.sofia_performance_logs TO authenticated;
GRANT ALL ON public.sofia_performance_logs TO service_role;

-- Example of failover sequence recorded in code logic (already present in Edge Function)
-- This migration ensures the backend is ready to store results.
