CREATE OR REPLACE FUNCTION public.check_rls_enabled(table_name text)
RETURNS boolean AS $$
DECLARE
    rls_enabled boolean;
BEGIN
    SELECT relrowsecurity INTO rls_enabled
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = table_name;
    
    RETURN rls_enabled;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant usage to authenticated users for health check dashboard
GRANT EXECUTE ON FUNCTION public.check_rls_enabled(text) TO authenticated;
