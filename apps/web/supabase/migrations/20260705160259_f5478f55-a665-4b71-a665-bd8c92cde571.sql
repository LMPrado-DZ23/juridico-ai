DROP POLICY IF EXISTS "Admins can manage rates" ON public.finops_provider_rates;
DROP POLICY IF EXISTS "Only super admins manage rates" ON public.finops_provider_rates;
DROP POLICY IF EXISTS "Authenticated can read rates" ON public.finops_provider_rates;

CREATE POLICY "Only super admins manage rates" ON public.finops_provider_rates
  FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

CREATE POLICY "Authenticated can read rates" ON public.finops_provider_rates
  FOR SELECT TO authenticated USING (true);