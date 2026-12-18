
-- =========================================================
-- P0 — Credenciais third-party: restringir a admins da empresa
-- =========================================================
DROP POLICY IF EXISTS "Staff manage projuris_settings" ON public.projuris_settings;
CREATE POLICY "Admins manage projuris_settings"
ON public.projuris_settings
FOR ALL
TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_admin(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_admin(company_id));

DROP POLICY IF EXISTS "Staff manage whatsapp_instances" ON public.whatsapp_instances;
CREATE POLICY "Admins manage whatsapp_instances"
ON public.whatsapp_instances
FOR ALL
TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_admin(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_admin(company_id));

DROP POLICY IF EXISTS "Staff manage signature_providers" ON public.signature_providers;
CREATE POLICY "Admins manage signature_providers"
ON public.signature_providers
FOR ALL
TO authenticated
USING (company_id = public.get_user_company_id() AND public.is_company_admin(company_id))
WITH CHECK (company_id = public.get_user_company_id() AND public.is_company_admin(company_id));

-- =========================================================
-- P2 — system_alerts: restringir a Super Admin apenas
-- =========================================================
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.roles r ON r.id = u.role_id
    WHERE u.id = auth.uid()
      AND r.name IN ('Super Admin','SUPER_ADMIN')
  );
$$;

DROP POLICY IF EXISTS "Admins read system_alerts" ON public.system_alerts;
DROP POLICY IF EXISTS "Admins write system_alerts" ON public.system_alerts;

CREATE POLICY "Super admins read system_alerts"
ON public.system_alerts FOR SELECT TO authenticated
USING (public.is_super_admin());

CREATE POLICY "Super admins write system_alerts"
ON public.system_alerts FOR ALL TO authenticated
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

-- =========================================================
-- P2 — search_path fixo em funções próprias sem ele
-- =========================================================
ALTER FUNCTION public.match_legal_vectors(vector, double precision, integer)  SET search_path = public;
ALTER FUNCTION public.match_jurisprudence(vector, double precision, integer)  SET search_path = public;
ALTER FUNCTION public.match_jurisprudence(vector, double precision, integer, text) SET search_path = public;
ALTER FUNCTION public.match_ai_memory(vector, double precision, integer)      SET search_path = public;
ALTER FUNCTION public.match_legal_documents(vector, double precision, integer, uuid) SET search_path = public;
ALTER FUNCTION public.match_legal_documents(vector, double precision, integer, text) SET search_path = public;
ALTER FUNCTION public.match_legal_articles(text, text)                        SET search_path = public;
ALTER FUNCTION public.handle_core_updated_at()                                SET search_path = public;
ALTER FUNCTION public.handle_updated_at()                                     SET search_path = public;
ALTER FUNCTION public.update_marketplace_item_rating()                        SET search_path = public;
ALTER FUNCTION public.check_rls_enabled(text)                                 SET search_path = public;

-- =========================================================
-- P2 — Revogar EXECUTE de funções SECURITY DEFINER de uso interno
-- (permanecem chamáveis por triggers e políticas RLS)
-- =========================================================
REVOKE EXECUTE ON FUNCTION public.prevent_modification()               FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fn_log_contract_event()              FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fn_log_process_event()               FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fn_log_document_event()              FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fn_log_signature_audit()             FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fn_update_account_balance()          FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fn_seed_hearing_reminder()           FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user()                    FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_sync()               FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_provisioning()       FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_signature_status_audit()      FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_clause_approval_log()         FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.core_generate_signature_evidence()   FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_usage_limits()                 FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column()           FROM anon, authenticated;
