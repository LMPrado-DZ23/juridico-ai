-- Corrigindo políticas excessivamente permissivas para papéis e permissões
DROP POLICY IF EXISTS "Users can view roles" ON public.roles;
CREATE POLICY "Tenant isolation roles" ON public.roles
FOR SELECT TO authenticated
USING (company_id = get_user_company_id());

DROP POLICY IF EXISTS "Permissions are viewable by authenticated users" ON public.permissions;
DROP POLICY IF EXISTS "Tenant staff view permissions" ON public.permissions;
CREATE POLICY "Tenant isolation permissions" ON public.permissions
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()));

-- Garantindo que usuários só vejam permissões vinculadas ao seu papel (opcional mas recomendado)
-- Por agora, apenas isolamos por autenticação para não quebrar o carregamento de roles/permissions na UI de configurações.