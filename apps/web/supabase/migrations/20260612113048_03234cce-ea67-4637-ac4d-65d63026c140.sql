-- Update policies to use public.users instead of auth.users
DROP POLICY IF EXISTS "Portal access client_requests" ON public.client_requests;
CREATE POLICY "Portal access client_requests" ON public.client_requests
FOR ALL TO authenticated
USING (
  client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  ) OR (
    SELECT r.name FROM public.roles r 
    JOIN public.users u ON u.role_id = r.id 
    WHERE u.id = auth.uid()
  ) <> 'CLIENTE_PORTAL'
);

DROP POLICY IF EXISTS "Portal access client_notifications" ON public.client_notifications;
CREATE POLICY "Portal access client_notifications" ON public.client_notifications
FOR ALL TO authenticated
USING (
  client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  ) OR (
    SELECT r.name FROM public.roles r 
    JOIN public.users u ON u.role_id = r.id 
    WHERE u.id = auth.uid()
  ) <> 'CLIENTE_PORTAL'
);

DROP POLICY IF EXISTS "Portal access processes" ON public.processes;
CREATE POLICY "Portal access processes" ON public.processes
FOR ALL TO authenticated
USING (
  client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  ) OR (
    SELECT r.name FROM public.roles r 
    JOIN public.users u ON u.role_id = r.id 
    WHERE u.id = auth.uid()
  ) <> 'CLIENTE_PORTAL'
);

DROP POLICY IF EXISTS "Portal access contracts" ON public.contracts;
CREATE POLICY "Portal access contracts" ON public.contracts
FOR ALL TO authenticated
USING (
  client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  ) OR (
    SELECT r.name FROM public.roles r 
    JOIN public.users u ON u.role_id = r.id 
    WHERE u.id = auth.uid()
  ) <> 'CLIENTE_PORTAL'
);

DROP POLICY IF EXISTS "Portal access documents" ON public.documents;
CREATE POLICY "Portal access documents" ON public.documents
FOR ALL TO authenticated
USING (
  (portal_visible = true AND client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  )) OR (
    SELECT r.name FROM public.roles r 
    JOIN public.users u ON u.role_id = r.id 
    WHERE u.id = auth.uid()
  ) <> 'CLIENTE_PORTAL'
);

DROP POLICY IF EXISTS "Portal access financial_transactions" ON public.financial_transactions;
CREATE POLICY "Portal access financial_transactions" ON public.financial_transactions
FOR ALL TO authenticated
USING (
  client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  ) OR (
    SELECT r.name FROM public.roles r 
    JOIN public.users u ON u.role_id = r.id 
    WHERE u.id = auth.uid()
  ) <> 'CLIENTE_PORTAL'
);

DROP POLICY IF EXISTS "Data Room isolation" ON public.data_rooms;
CREATE POLICY "Data Room isolation" ON public.data_rooms
FOR ALL TO authenticated
USING (
  office_id IN (
    SELECT id FROM public.users 
    WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
  ) OR client_id IN (
    SELECT id FROM public.clients 
    WHERE email = (SELECT email FROM public.users WHERE id = auth.uid())
  )
);
