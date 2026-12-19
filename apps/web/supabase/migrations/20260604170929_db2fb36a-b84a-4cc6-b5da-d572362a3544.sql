-- 1. FIX INSECURE FUNCTIONS (Missing search_path)
ALTER FUNCTION public.get_contextual_memories(uuid, uuid, uuid, uuid, integer) SET search_path = public;

-- 2. HARDEN PERMISSIONS TABLE RLS
DROP POLICY IF EXISTS "Public permissions are viewable" ON public.permissions;
DROP POLICY IF EXISTS "Permissions are viewable by authenticated users" ON public.permissions;
CREATE POLICY "Permissions are viewable by authenticated users" 
ON public.permissions FOR SELECT 
TO authenticated 
USING (true);

-- 3. ADD MISSING POLICIES FOR WORKFLOW TABLES (Tenant Isolation)
-- workflow_checklists
DROP POLICY IF EXISTS "Tenant isolation workflow_checklists" ON public.workflow_checklists;
CREATE POLICY "Tenant isolation workflow_checklists" 
ON public.workflow_checklists FOR ALL 
TO authenticated 
USING (
    workflow_run_id IN (
        SELECT r.id FROM public.workflow_runs r
        JOIN public.users u ON u.company_id = r.company_id
        WHERE u.id = auth.uid()
    )
)
WITH CHECK (
    workflow_run_id IN (
        SELECT r.id FROM public.workflow_runs r
        JOIN public.users u ON u.company_id = r.company_id
        WHERE u.id = auth.uid()
    )
);

-- workflow_comments
DROP POLICY IF EXISTS "Tenant isolation workflow_comments" ON public.workflow_comments;
CREATE POLICY "Tenant isolation workflow_comments" 
ON public.workflow_comments FOR ALL 
TO authenticated 
USING (
    workflow_run_id IN (
        SELECT r.id FROM public.workflow_runs r
        JOIN public.users u ON u.company_id = r.company_id
        WHERE u.id = auth.uid()
    )
)
WITH CHECK (
    workflow_run_id IN (
        SELECT r.id FROM public.workflow_runs r
        JOIN public.users u ON u.company_id = r.company_id
        WHERE u.id = auth.uid()
    )
);

-- workflow_approvals
DROP POLICY IF EXISTS "Tenant isolation workflow_approvals" ON public.workflow_approvals;
CREATE POLICY "Tenant isolation workflow_approvals" 
ON public.workflow_approvals FOR ALL 
TO authenticated 
USING (
    workflow_run_id IN (
        SELECT r.id FROM public.workflow_runs r
        JOIN public.users u ON u.company_id = r.company_id
        WHERE u.id = auth.uid()
    )
)
WITH CHECK (
    workflow_run_id IN (
        SELECT r.id FROM public.workflow_runs r
        JOIN public.users u ON u.company_id = r.company_id
        WHERE u.id = auth.uid()
    )
);

-- 4. VERIFY GRANTS (CRITICAL)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_checklists TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_comments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_approvals TO authenticated;
GRANT ALL ON public.workflow_checklists TO service_role;
GRANT ALL ON public.workflow_comments TO service_role;
GRANT ALL ON public.workflow_approvals TO service_role;

-- 5. ENSURE RLS IS ENABLED (Sanity Check)
ALTER TABLE public.workflow_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
