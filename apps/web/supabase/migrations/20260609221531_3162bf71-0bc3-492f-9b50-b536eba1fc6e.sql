
-- 1. Hardening RLS (Linter issues 10-14+)
-- identified permissive patterns in scan
ALTER TABLE public.core_subscription_plans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view global plans" ON public.core_subscription_plans;
CREATE POLICY "Users view global plans" ON public.core_subscription_plans 
FOR SELECT TO authenticated USING (is_active = true);

-- audit_logs isolation narrowing
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation audit_logs" ON public.audit_logs;
CREATE POLICY "Tenant isolation audit_logs" ON public.audit_logs 
FOR SELECT TO authenticated USING (company_id = get_user_company_id());

-- telemetry logs (user_activity_logs)
ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation activity_logs" ON public.user_activity_logs;
CREATE POLICY "Tenant isolation activity_logs" ON public.user_activity_logs 
FOR ALL TO authenticated USING (company_id = get_user_company_id()) WITH CHECK (company_id = get_user_company_id());

-- 2. Infrastructure Hardening (Function Search Path)
-- Fix missing or mutable paths on internal triggers
ALTER FUNCTION public.fn_log_signature_audit() SET search_path = public;
ALTER FUNCTION public.core_generate_signature_evidence() SET search_path = public;

-- 3. Storage Hardening (Buckets & RLS)
-- Note: Buckets are created via UI tool, here we ensure policies exist on storage.objects
-- assuming buckets 'documents' and 'evidence' exist
CREATE POLICY "Tenant isolation storage" ON storage.objects 
FOR ALL TO authenticated 
USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = get_user_company_id()::text)
WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = get_user_company_id()::text);

-- 4. Scale Preparation: Indexes for Multi-tenant Performance
CREATE INDEX IF NOT EXISTS idx_contracts_company_id ON public.contracts(company_id);
CREATE INDEX IF NOT EXISTS idx_documents_company_id ON public.documents(company_id);
CREATE INDEX IF NOT EXISTS idx_signatures_company_id ON public.contract_signatures(company_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_company_id ON public.core_audit_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_users_company_id ON public.users(company_id);
