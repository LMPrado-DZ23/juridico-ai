-- 1. Feature Flags
CREATE TABLE public.feature_flags (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    is_enabled BOOLEAN DEFAULT false,
    company_id UUID REFERENCES public.companies(id), -- Null for global flags
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.feature_flags TO authenticated;
GRANT ALL ON public.feature_flags TO service_role;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tenant isolation feature_flags" ON public.feature_flags 
FOR SELECT USING (company_id IS NULL OR company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 2. Beta Invites
CREATE TABLE public.beta_invites (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    token TEXT NOT NULL UNIQUE,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    role_id UUID REFERENCES public.roles(id),
    invited_by UUID REFERENCES auth.users(id),
    status TEXT DEFAULT 'pending', -- pending, accepted, expired
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.beta_invites TO authenticated;
GRANT ALL ON public.beta_invites TO service_role;
ALTER TABLE public.beta_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tenant isolation beta_invites" ON public.beta_invites 
FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 3. Advanced Telemetry & Usage Logs
CREATE TABLE public.user_activity_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    module TEXT NOT NULL,
    action TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb, -- Store click coordinates, performance metrics, etc.
    session_id TEXT,
    duration_ms INTEGER,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.user_activity_logs TO authenticated;
GRANT ALL ON public.user_activity_logs TO service_role;
ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert activity logs" ON public.user_activity_logs FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins can view company activity" ON public.user_activity_logs FOR SELECT USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 4. Sofia Monitoring
CREATE TABLE public.sofia_performance_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID REFERENCES public.ai_conversations(id),
    user_id UUID REFERENCES auth.users(id),
    company_id UUID REFERENCES public.companies(id),
    query_length INTEGER,
    response_length INTEGER,
    tokens_used INTEGER,
    latency_ms INTEGER,
    confidence_score FLOAT,
    user_rating INTEGER, -- 1 to 5
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.sofia_performance_logs TO authenticated;
GRANT ALL ON public.sofia_performance_logs TO service_role;
ALTER TABLE public.sofia_performance_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tenant isolation sofia_logs" ON public.sofia_performance_logs FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 5. Dashboard View for Beta Management
CREATE OR REPLACE VIEW public.beta_usage_dashboard AS
SELECT 
    company_id,
    module,
    COUNT(*) as total_actions,
    COUNT(DISTINCT user_id) as active_users,
    AVG(duration_ms) as avg_response_time,
    COUNT(error_message) FILTER (WHERE error_message IS NOT NULL) as error_count
FROM public.user_activity_logs
GROUP BY company_id, module;

GRANT SELECT ON public.beta_usage_dashboard TO authenticated;