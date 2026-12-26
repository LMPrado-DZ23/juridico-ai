-- Garantir que as tabelas tenham RLS habilitado
ALTER TABLE public.legal_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_timeline ENABLE ROW LEVEL SECURITY;

-- Política para Legal Entities
DROP POLICY IF EXISTS "Tenant isolation legal_entities" ON public.legal_entities;
CREATE POLICY "Tenant isolation legal_entities" ON public.legal_entities 
FOR ALL TO authenticated 
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())) 
WITH CHECK (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Política para Clients
DROP POLICY IF EXISTS "Tenant isolation clients" ON public.clients;
CREATE POLICY "Tenant isolation clients" ON public.clients 
FOR ALL TO authenticated 
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())) 
WITH CHECK (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Política para Timeline
DROP POLICY IF EXISTS "Tenant isolation client_timeline" ON public.client_timeline;
CREATE POLICY "Tenant isolation client_timeline" ON public.client_timeline 
FOR ALL TO authenticated 
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())) 
WITH CHECK (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
