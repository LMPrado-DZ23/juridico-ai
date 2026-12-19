-- Seed default financial categories for existing companies
DO $$
DECLARE
    comp RECORD;
BEGIN
    FOR comp IN SELECT id FROM public.companies LOOP
        -- Income Categories
        INSERT INTO public.financial_categories (company_id, name, type) VALUES 
            (comp.id, 'Honorários Pro Labore', 'income'),
            (comp.id, 'Honorários de Sucumbência', 'income'),
            (comp.id, 'Honorários de Êxito', 'income'),
            (comp.id, 'Consultoria Jurídica', 'income'),
            (comp.id, 'Reembolso de Custas', 'income');

        -- Expense Categories
        INSERT INTO public.financial_categories (company_id, name, type) VALUES 
            (comp.id, 'Aluguel e Condomínio', 'expense'),
            (comp.id, 'Sistemas e Software', 'expense'),
            (comp.id, 'Marketing Jurídico', 'expense'),
            (comp.id, 'Salários e Encargos', 'expense'),
            (comp.id, 'Custas Processuais', 'expense'),
            (comp.id, 'Manutenção e Limpeza', 'expense');
            
        -- Initial Account
        INSERT INTO public.financial_accounts (company_id, name, type, balance) VALUES
            (comp.id, 'Caixa Principal', 'bank', 0);
            
    END LOOP;
END $$;
