-- Sofia Manager Infrastructure

-- 1. Analyses Table
CREATE TABLE public.sofia_manager_analyses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  analysis_type TEXT NOT NULL, -- 'productivity', 'financial', 'risk', 'workload'
  summary TEXT NOT NULL,
  detailed_findings JSONB DEFAULT '{}'::jsonb,
  score NUMERIC(5,2), -- Overall health score for the category
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES public.users(id)
);

-- 2. Recommendations Table
CREATE TABLE public.sofia_manager_recommendations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  analysis_id UUID REFERENCES public.sofia_manager_analyses(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  impact_area TEXT, -- 'financial', 'operational', 'compliance'
  status TEXT DEFAULT 'pending', -- 'pending', 'applied', 'dismissed'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. Alerts Table
CREATE TABLE public.sofia_manager_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL, -- 'delay', 'revenue_concentration', 'delinquency', 'overload'
  message TEXT NOT NULL,
  severity TEXT DEFAULT 'warning', -- 'info', 'warning', 'critical'
  metadata JSONB DEFAULT '{}'::jsonb,
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS and Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sofia_manager_analyses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sofia_manager_recommendations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sofia_manager_alerts TO authenticated;

GRANT ALL ON public.sofia_manager_analyses TO service_role;
GRANT ALL ON public.sofia_manager_recommendations TO service_role;
GRANT ALL ON public.sofia_manager_alerts TO service_role;

ALTER TABLE public.sofia_manager_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sofia_manager_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sofia_manager_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation sofia_manager_analyses" ON public.sofia_manager_analyses
  FOR ALL TO authenticated USING (company_id = get_user_company_id()) WITH CHECK (company_id = get_user_company_id());

CREATE POLICY "Tenant isolation sofia_manager_recommendations" ON public.sofia_manager_recommendations
  FOR ALL TO authenticated USING (company_id = get_user_company_id()) WITH CHECK (company_id = get_user_company_id());

CREATE POLICY "Tenant isolation sofia_manager_alerts" ON public.sofia_manager_alerts
  FOR ALL TO authenticated USING (company_id = get_user_company_id()) WITH CHECK (company_id = get_user_company_id());

-- Helper function to get lawyer workload data for Sofia
CREATE OR REPLACE FUNCTION public.get_lawyer_workload_summary()
RETURNS TABLE (
  lawyer_id UUID,
  lawyer_name TEXT,
  active_processes BIGINT,
  pending_tasks BIGINT,
  overdue_tasks BIGINT
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id as lawyer_id,
    u.name as lawyer_name,
    COUNT(DISTINCT p.id)::BIGINT as active_processes,
    COUNT(DISTINCT CASE WHEN t.status != 'done' THEN t.id END)::BIGINT as pending_tasks,
    COUNT(DISTINCT CASE WHEN t.status != 'done' AND t.due_date < now() THEN t.id END)::BIGINT as overdue_tasks
  FROM public.users u
  LEFT JOIN public.processes p ON u.id = p.responsible_user_id AND p.status = 'active'
  LEFT JOIN public.tasks t ON u.id = t.responsible_user_id AND t.deleted_at IS NULL
  WHERE u.company_id = get_user_company_id()
  GROUP BY u.id, u.name;
END;
$$;
