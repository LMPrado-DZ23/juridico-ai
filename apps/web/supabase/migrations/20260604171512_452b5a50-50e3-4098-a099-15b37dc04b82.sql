-- 1. CREATE TABLES FOR CLIENT PORTAL COMMUNICATION
CREATE TABLE IF NOT EXISTS public.client_requests (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    client_id UUID NOT NULL REFERENCES public.clients(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'open',
    priority TEXT NOT NULL DEFAULT 'medium',
    category TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.client_notifications (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    client_id UUID NOT NULL REFERENCES public.clients(id),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    link TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. ENHANCE DOCUMENTS TABLE
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'portal_visible') THEN
        ALTER TABLE public.documents ADD COLUMN portal_visible BOOLEAN DEFAULT false;
    END IF;
END $$;

-- 3. GRANTS
GRANT SELECT, INSERT, UPDATE ON public.client_requests TO authenticated;
GRANT SELECT, UPDATE ON public.client_notifications TO authenticated;
GRANT ALL ON public.client_requests TO service_role;
GRANT ALL ON public.client_notifications TO service_role;

-- 4. ENABLE RLS
ALTER TABLE public.client_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_notifications ENABLE ROW LEVEL SECURITY;

-- 5. RLS POLICIES FOR CLIENT_PORTAL
-- We assume CLIENTE_PORTAL role name exists or will be created.

-- Helper to identify if user is CLIENTE_PORTAL
-- Using a subquery on roles table linked via users.role_id

-- Policy for client_requests
CREATE POLICY "Portal access client_requests" ON public.client_requests
FOR ALL TO authenticated
USING (
    client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid()))
    OR 
    (SELECT r.name FROM public.roles r JOIN public.users u ON u.role_id = r.id WHERE u.id = auth.uid()) != 'CLIENTE_PORTAL'
);

-- Policy for client_notifications
CREATE POLICY "Portal access client_notifications" ON public.client_notifications
FOR SELECT TO authenticated
USING (
    client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid()))
    OR 
    (SELECT r.name FROM public.roles r JOIN public.users u ON u.role_id = r.id WHERE u.id = auth.uid()) != 'CLIENTE_PORTAL'
);

-- Policy for viewing OWN processes
DROP POLICY IF EXISTS "Clients can view only their own processes" ON public.processes;
CREATE POLICY "Portal access processes" ON public.processes
FOR SELECT TO authenticated
USING (
    client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid()))
    OR 
    (SELECT r.name FROM public.roles r JOIN public.users u ON u.role_id = r.id WHERE u.id = auth.uid()) != 'CLIENTE_PORTAL'
);

-- Policy for viewing OWN contracts
DROP POLICY IF EXISTS "Clients can view only their own contracts" ON public.contracts;
CREATE POLICY "Portal access contracts" ON public.contracts
FOR SELECT TO authenticated
USING (
    client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid()))
    OR 
    (SELECT r.name FROM public.roles r JOIN public.users u ON u.role_id = r.id WHERE u.id = auth.uid()) != 'CLIENTE_PORTAL'
);

-- Policy for viewing OWN documents (if marked visible)
DROP POLICY IF EXISTS "Clients can view only authorized documents" ON public.documents;
CREATE POLICY "Portal access documents" ON public.documents
FOR SELECT TO authenticated
USING (
    (portal_visible = true AND client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())))
    OR 
    (SELECT r.name FROM public.roles r JOIN public.users u ON u.role_id = r.id WHERE u.id = auth.uid()) != 'CLIENTE_PORTAL'
);

-- Policy for viewing OWN transactions
DROP POLICY IF EXISTS "Clients can view only their own financial transactions" ON public.financial_transactions;
CREATE POLICY "Portal access financial_transactions" ON public.financial_transactions
FOR SELECT TO authenticated
USING (
    client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid()))
    OR 
    (SELECT r.name FROM public.roles r JOIN public.users u ON u.role_id = r.id WHERE u.id = auth.uid()) != 'CLIENTE_PORTAL'
);
