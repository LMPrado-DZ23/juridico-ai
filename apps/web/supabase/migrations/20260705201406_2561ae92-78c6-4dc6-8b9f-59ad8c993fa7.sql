
-- 1. data_room_shares: replace public-role policy with authenticated-only
DROP POLICY IF EXISTS "Office can manage shares" ON public.data_room_shares;
CREATE POLICY "Office can manage shares"
ON public.data_room_shares
FOR ALL
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.data_room_files f
  JOIN public.data_room_folders fo ON f.folder_id = fo.id
  JOIN public.data_rooms dr ON fo.data_room_id = dr.id
  WHERE f.id = data_room_shares.file_id AND dr.office_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.data_room_files f
  JOIN public.data_room_folders fo ON f.folder_id = fo.id
  JOIN public.data_rooms dr ON fo.data_room_id = dr.id
  WHERE f.id = data_room_shares.file_id AND dr.office_id = auth.uid()
));

-- 2. jurisprudence_documents: drop duplicate public-role SELECT policy
DROP POLICY IF EXISTS "Users can view jurisprudence documents from their company" ON public.jurisprudence_documents;

-- 3. finops_provider_rates: remove broad authenticated read policies
DROP POLICY IF EXISTS "Authenticated can read rates" ON public.finops_provider_rates;
DROP POLICY IF EXISTS "Authenticated read finops rates" ON public.finops_provider_rates;

-- 4. storage.objects: remove overly permissive documents-bucket policy
DROP POLICY IF EXISTS "authenticated_access" ON storage.objects;

-- 5. companies: verify company_id from users table, not the JWT
DROP POLICY IF EXISTS "Users can view their own company" ON public.companies;
CREATE POLICY "Users can view their own company"
ON public.companies
FOR SELECT
TO authenticated
USING (id = public.get_user_company_id());

-- 6. core_audit_logs: require company_id to match caller's company on INSERT
DROP POLICY IF EXISTS "Users can insert company audit logs" ON public.core_audit_logs;
CREATE POLICY "Users can insert company audit logs"
ON public.core_audit_logs
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND company_id IS NOT NULL
  AND company_id = public.current_user_company_id()
);

-- Also tighten SELECT policy role scope from public to authenticated
DROP POLICY IF EXISTS "Users can view company logs" ON public.core_audit_logs;
CREATE POLICY "Users can view company logs"
ON public.core_audit_logs
FOR SELECT
TO authenticated
USING (company_id = public.current_user_company_id());

-- 7. Role/permission RPCs: enforce caller's own company as target
CREATE OR REPLACE FUNCTION public.assign_permissions_to_role(target_company_id uuid, role_name text, permission_patterns text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF target_company_id IS DISTINCT FROM public.get_user_company_id() THEN
    RAISE EXCEPTION 'Unauthorized: target_company_id must match the caller''s company';
  END IF;

  IF NOT public.is_company_admin(target_company_id) THEN
    RAISE EXCEPTION 'Unauthorized: caller must be an admin of the target company';
  END IF;

  INSERT INTO public.role_permissions (role_id, permission_id)
  SELECT r.id, p.id
  FROM public.roles r
  CROSS JOIN public.permissions p
  WHERE r.company_id = target_company_id
    AND r.name = role_name
    AND EXISTS (SELECT 1 FROM unnest(permission_patterns) pattern WHERE p.name LIKE pattern)
  ON CONFLICT DO NOTHING;
END;
$function$;

CREATE OR REPLACE FUNCTION public.seed_default_roles(target_company_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF target_company_id IS DISTINCT FROM public.get_user_company_id() THEN
    RAISE EXCEPTION 'Unauthorized: target_company_id must match the caller''s company';
  END IF;

  IF NOT public.is_company_admin(target_company_id) THEN
    RAISE EXCEPTION 'Unauthorized: caller must be an admin of the target company';
  END IF;

  INSERT INTO public.roles (company_id, name, description)
  VALUES
    (target_company_id, 'Super Admin', 'Acesso total ao sistema e configurações globais da empresa'),
    (target_company_id, 'Administrador', 'Gerenciamento administrativo completo'),
    (target_company_id, 'Sócio', 'Visualização total e decisões estratégicas'),
    (target_company_id, 'Advogado', 'Gestão técnica de processos e contratos'),
    (target_company_id, 'Estagiário', 'Auxílio em processos e tarefas administrativas'),
    (target_company_id, 'Financeiro', 'Gestão de contas e transações'),
    (target_company_id, 'Atendimento', 'Interface inicial com clientes'),
    (target_company_id, 'Cliente', 'Acesso restrito ao portal do cliente')
  ON CONFLICT (company_id, name) DO NOTHING;
END;
$function$;
