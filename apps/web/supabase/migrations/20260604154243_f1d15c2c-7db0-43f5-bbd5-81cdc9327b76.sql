-- Refine users RLS
DROP POLICY IF EXISTS "Tenant isolation users" ON public.users;

CREATE POLICY "Users can view own profile" ON public.users
FOR SELECT TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Admins can view all company users" ON public.users
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users requester
    JOIN public.roles r ON requester.role_id = r.id
    WHERE requester.id = auth.uid()
    AND requester.company_id = public.users.company_id
    AND r.name IN ('Super Admin', 'Administrador')
  )
);

-- Note: Other CRUD policies would follow similar logic
