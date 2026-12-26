-- Ensure RLS on AI tables is robust and doesn't rely on auth.users directly in complex ways
DROP POLICY IF EXISTS "AI conversations tenant isolation" ON public.ai_conversations;
CREATE POLICY "AI conversations tenant isolation" ON public.ai_conversations
FOR ALL TO authenticated
USING (company_id = get_user_company_id());

DROP POLICY IF EXISTS "AI messages tenant isolation" ON public.ai_messages;
CREATE POLICY "AI messages tenant isolation" ON public.ai_messages
FOR ALL TO authenticated
USING (company_id = get_user_company_id());

-- Grant usage on sequence for logging
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Ensure AI Gateway logs table is accessible
GRANT SELECT, INSERT ON public.sofia_performance_logs TO authenticated;

-- Fix any legacy get_auth_company_id issues if present in triggers or policies
-- (Assuming get_user_company_id is the primary modern function now)
