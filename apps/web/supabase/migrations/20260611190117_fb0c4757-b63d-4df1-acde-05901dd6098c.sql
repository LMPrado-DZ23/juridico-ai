-- Ensure auth helper function exists for company isolation
CREATE OR REPLACE FUNCTION public.get_auth_company_id()
RETURNS uuid AS $$
  SELECT (auth.jwt() ->> 'company_id')::uuid;
$$ LANGUAGE sql STABLE;

-- 1. COMPANIES Table RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own company" ON public.companies;
CREATE POLICY "Users can view their own company" ON public.companies
    FOR SELECT USING (id = public.get_auth_company_id());

-- 2. USERS Table RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view users from the same company" ON public.users;
CREATE POLICY "Users can view users from the same company" ON public.users
    FOR SELECT USING (company_id = public.get_auth_company_id());

-- 3. PROCESSES Table RLS
ALTER TABLE public.processes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage processes from their company" ON public.processes;
CREATE POLICY "Users can manage processes from their company" ON public.processes
    FOR ALL USING (company_id = public.get_auth_company_id())
    WITH CHECK (company_id = public.get_auth_company_id());

-- 4. FINANCIAL_TRANSACTIONS Table RLS
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage transactions from their company" ON public.financial_transactions;
CREATE POLICY "Users can manage transactions from their company" ON public.financial_transactions
    FOR ALL USING (company_id = public.get_auth_company_id())
    WITH CHECK (company_id = public.get_auth_company_id());

-- 5. AI_MESSAGES Table RLS
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage AI messages from their company" ON public.ai_messages;
CREATE POLICY "Users can manage AI messages from their company" ON public.ai_messages
    FOR ALL USING (company_id = public.get_auth_company_id())
    WITH CHECK (company_id = public.get_auth_company_id());

-- Granting permissions (Standard Lovable requirement)
GRANT SELECT, UPDATE ON public.companies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.processes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.financial_transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_messages TO authenticated;

-- Ensure service_role has access for Edge Functions
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- Adding updated_at trigger helper if it doesn't exist
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to core tables
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('companies', 'users', 'processes', 'financial_transactions', 'ai_messages', 'contracts', 'clients')
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON public.%I', t);
        EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at()', t);
    END LOOP;
END;
$$;
