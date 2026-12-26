-- Adicionar políticas para permitir acesso anônimo ao marketplace
DROP POLICY IF EXISTS "Categories are public" ON public.marketplace_categories;
CREATE POLICY "Categories are public" ON public.marketplace_categories
    FOR SELECT TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Marketplace items visibility" ON public.marketplace_items;
CREATE POLICY "Marketplace items visibility" ON public.marketplace_items
    FOR SELECT TO anon, authenticated
    USING (
        visibility = 'marketplace' OR 
        (visibility = 'company' AND company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid())) OR
        owner_id = auth.uid()
    );

-- Garantir permissões de SELECT para o role anon
GRANT SELECT ON public.marketplace_categories TO anon;
GRANT SELECT ON public.marketplace_items TO anon;
GRANT SELECT ON public.marketplace_categories TO authenticated;
GRANT SELECT ON public.marketplace_items TO authenticated;