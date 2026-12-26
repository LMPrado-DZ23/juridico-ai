-- 1. Fix search_path for existing functions to prevent hijacking
ALTER FUNCTION public.get_user_company_id() SET search_path = public;
ALTER FUNCTION public.update_updated_at_column() SET search_path = public;

-- 2. Restrict EXECUTE on sensitive security functions
REVOKE EXECUTE ON FUNCTION public.get_user_company_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_user_company_id() TO authenticated, service_role;

-- 3. Soft Delete Helper Function
CREATE OR REPLACE FUNCTION public.is_active(deleted_at TIMESTAMPTZ)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql IMMUTABLE SET search_path = public;

-- 4. Update RLS policies with soft-delete support
DO $$ 
DECLARE 
    t TEXT;
BEGIN 
    FOR t IN 
        SELECT table_name FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND column_name = 'deleted_at'
        AND table_name != 'companies' -- handled separately
    LOOP 
        -- Drop old policy pattern
        EXECUTE format('DROP POLICY IF EXISTS "Tenant isolation %I" ON public.%I', t, t);
        
        -- Create new policy that includes soft-delete check
        EXECUTE format('
            CREATE POLICY "Tenant isolation %I" ON public.%I 
            AS PERMISSIVE 
            FOR ALL 
            TO authenticated 
            USING (
                company_id = public.get_user_company_id() 
                AND deleted_at IS NULL
            ) 
            WITH CHECK (company_id = public.get_user_company_id())', t, t);
    END LOOP;
END $$;

-- 5. Handle Companies table specially (id instead of company_id)
DROP POLICY IF EXISTS "Users can view their own company" ON public.companies;
CREATE POLICY "Users can view their own company" ON public.companies 
FOR SELECT TO authenticated 
USING (id = public.get_user_company_id() AND deleted_at IS NULL);
