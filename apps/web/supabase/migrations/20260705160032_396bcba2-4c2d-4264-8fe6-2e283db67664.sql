
CREATE OR REPLACE FUNCTION public.is_company_staff(_company_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    LEFT JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = auth.uid()
      AND u.company_id = _company_id
      AND (r.name IS NULL OR r.name NOT IN ('Cliente', 'CLIENTE_PORTAL'))
  );
$$;

CREATE OR REPLACE FUNCTION public.is_company_admin(_company_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = auth.uid()
      AND u.company_id = _company_id
      AND r.name IN ('Super Admin', 'SUPER_ADMIN', 'Administrador', 'ADMINISTRADOR')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = auth.uid()
      AND r.name IN ('Super Admin', 'SUPER_ADMIN', 'Administrador', 'ADMINISTRADOR')
  );
$$;

CREATE OR REPLACE FUNCTION public.assign_permissions_to_role(target_company_id uuid, role_name text, permission_patterns text[])
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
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
$$;

CREATE OR REPLACE FUNCTION public.seed_default_roles(target_company_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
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
$$;

REVOKE EXECUTE ON FUNCTION public.assign_permissions_to_role(uuid, text, text[]) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.seed_default_roles(uuid) FROM PUBLIC, anon;

DROP POLICY IF EXISTS "Allow all read for authenticated on jurisprudence" ON public.jurisprudence_documents;
DROP POLICY IF EXISTS "Allow read on jurisprudence" ON public.jurisprudence_documents;
DROP POLICY IF EXISTS "Users can manage jurisprudence documents from their company" ON public.jurisprudence_documents;

CREATE POLICY "Company users read jurisprudence"
  ON public.jurisprudence_documents FOR SELECT
  TO authenticated
  USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Company users manage jurisprudence"
  ON public.jurisprudence_documents FOR ALL
  TO authenticated
  USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()))
  WITH CHECK (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

REVOKE SELECT ON public.jurisprudence_documents FROM anon;

DROP POLICY IF EXISTS "Anyone with valid share can read shares" ON public.data_room_shares;
REVOKE SELECT ON public.data_room_shares FROM anon;

DROP POLICY IF EXISTS "Admins can manage rates" ON public.finops_provider_rates;
CREATE POLICY "Authenticated read finops rates"
  ON public.finops_provider_rates FOR SELECT
  TO authenticated
  USING (true);
CREATE POLICY "Admins manage finops rates"
  ON public.finops_provider_rates FOR ALL
  TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());
REVOKE ALL ON public.finops_provider_rates FROM anon;

DROP POLICY IF EXISTS "Enable all for authenticated" ON public.system_alerts;
CREATE POLICY "Admins read system_alerts"
  ON public.system_alerts FOR SELECT
  TO authenticated
  USING (public.is_platform_admin());
CREATE POLICY "Admins write system_alerts"
  ON public.system_alerts FOR ALL
  TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Tenant isolation projuris_settings" ON public.projuris_settings;
CREATE POLICY "Staff manage projuris_settings"
  ON public.projuris_settings FOR ALL
  TO authenticated
  USING (company_id = get_user_company_id() AND public.is_company_staff(company_id))
  WITH CHECK (company_id = get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Tenant isolation whatsapp_instances" ON public.whatsapp_instances;
CREATE POLICY "Staff manage whatsapp_instances"
  ON public.whatsapp_instances FOR ALL
  TO authenticated
  USING (company_id = get_user_company_id() AND public.is_company_staff(company_id))
  WITH CHECK (company_id = get_user_company_id() AND public.is_company_staff(company_id));

DROP POLICY IF EXISTS "Tenant isolation signature_providers" ON public.signature_providers;
CREATE POLICY "Staff manage signature_providers"
  ON public.signature_providers FOR ALL
  TO authenticated
  USING (company_id = get_user_company_id() AND public.is_company_staff(company_id))
  WITH CHECK (company_id = get_user_company_id() AND public.is_company_staff(company_id));
