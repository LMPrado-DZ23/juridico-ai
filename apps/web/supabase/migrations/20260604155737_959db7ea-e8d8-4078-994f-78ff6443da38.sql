-- Seed default document categories for existing companies
DO $$
DECLARE
    comp RECORD;
BEGIN
    FOR comp IN SELECT id FROM public.companies LOOP
        INSERT INTO public.document_categories (company_id, name, description)
        VALUES 
            (comp.id, 'Petições', 'Petições iniciais, contestação, etc.'),
            (comp.id, 'Provas', 'Documentos probatórios, fotos, etc.'),
            (comp.id, 'Contratos', 'Contratos de honorários e minutas.'),
            (comp.id, 'Identificação', 'Documentos de identidade do cliente.'),
            (comp.id, 'Financeiro', 'Recibos, notas fiscais, comprovantes.'),
            (comp.id, 'Sentenças', 'Sentenças, acórdãos e decisões judiciais.')
        ON CONFLICT (company_id, name) DO NOTHING;
    END LOOP;
END $$;
