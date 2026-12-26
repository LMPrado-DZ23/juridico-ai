
DROP POLICY IF EXISTS "Users can manage transactions from their company" ON public.financial_transactions;
DROP POLICY IF EXISTS "Users can manage processes from their company" ON public.processes;
DROP POLICY IF EXISTS "Users can manage AI messages from their company" ON public.ai_messages;
DROP POLICY IF EXISTS "Users can view users from the same company" ON public.users;

-- Replace users same-company view policy with DB-verified lookup
CREATE POLICY "Users can view users from the same company"
ON public.users
FOR SELECT
TO authenticated
USING (company_id = public.get_user_company_id());

-- Tighten legal_documents public read to authenticated only
DROP POLICY IF EXISTS "Public legal documents are readable by everyone" ON public.legal_documents;
CREATE POLICY "Legal documents readable by authenticated users"
ON public.legal_documents
FOR SELECT
TO authenticated
USING (true);
