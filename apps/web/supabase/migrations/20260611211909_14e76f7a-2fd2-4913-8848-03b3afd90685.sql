-- Conceder permissões de SELECT para roles anon e authenticated
GRANT SELECT ON public.marketplace_items TO anon;
GRANT SELECT ON public.marketplace_items TO authenticated;
GRANT SELECT ON public.marketplace_categories TO anon;
GRANT SELECT ON public.marketplace_categories TO authenticated;
GRANT SELECT ON public.users TO anon;
GRANT SELECT ON public.users TO authenticated;