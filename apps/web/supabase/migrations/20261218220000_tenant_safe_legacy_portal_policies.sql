-- F1-11 security contract: the FastAPI Portal is the only Portal authority.
-- Legacy Supabase tables remain staff-only until their tenant-scoped FastAPI
-- contracts exist. Never use a role-name OR branch as tenant authorization.

DROP POLICY IF EXISTS "Portal access client_requests" ON public.client_requests;
CREATE POLICY "Legacy staff client_requests tenant isolation" ON public.client_requests
FOR ALL TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_staff(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Portal access client_notifications" ON public.client_notifications;
CREATE POLICY "Legacy staff client_notifications tenant isolation" ON public.client_notifications
FOR ALL TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_staff(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Portal access processes" ON public.processes;
CREATE POLICY "Legacy staff processes tenant isolation" ON public.processes
FOR ALL TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_staff(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Portal access contracts" ON public.contracts;
CREATE POLICY "Legacy staff contracts tenant isolation" ON public.contracts
FOR ALL TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_staff(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Portal access documents" ON public.documents;
CREATE POLICY "Legacy staff documents tenant isolation" ON public.documents
FOR ALL TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_staff(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Portal access financial_transactions" ON public.financial_transactions;
CREATE POLICY "Legacy staff financial tenant isolation" ON public.financial_transactions
FOR ALL TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_staff(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Data Room isolation" ON public.data_rooms;
CREATE POLICY "Legacy staff data rooms tenant isolation" ON public.data_rooms
FOR ALL TO authenticated
USING (
    public.is_company_staff(public.get_user_company_id())
    AND office_id IN (
        SELECT id FROM public.users
        WHERE company_id = public.get_user_company_id()
    )
)
WITH CHECK (
    public.is_company_staff(public.get_user_company_id())
    AND office_id IN (
        SELECT id FROM public.users
        WHERE company_id = public.get_user_company_id()
    )
);
