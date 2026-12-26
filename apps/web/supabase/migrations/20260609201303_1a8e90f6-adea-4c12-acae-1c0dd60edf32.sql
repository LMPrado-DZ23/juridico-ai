-- 1. ATUALIZAÇÃO DOS STATUS DE HOMOLOGAÇÃO
ALTER TABLE public.core_legal_library 
DROP CONSTRAINT IF EXISTS core_legal_library_approval_status_check;

ALTER TABLE public.core_legal_library 
ADD CONSTRAINT core_legal_library_approval_status_check 
CHECK (approval_status IN ('rascunho', 'em_revisao', 'homologado', 'producao', 'depreciado'));

-- 2. BLUEPRINTS INICIAIS (Apenas metadados mestres)
-- Nota: Inserção via migration para garantir que existam no ambiente
DO $$
DECLARE
    v_company_id UUID;
BEGIN
    SELECT id INTO v_company_id FROM public.companies LIMIT 1;
    
    IF v_company_id IS NOT NULL THEN
        -- Locação Residencial
        INSERT INTO public.core_contract_blueprints (company_id, name, description, category, is_active)
        VALUES (v_company_id, 'Locação Residencial', 'Modelo padrão DZ23 para locação imobiliária residencial', 'locacao', true)
        ON CONFLICT DO NOTHING;

        -- Locação Comercial
        INSERT INTO public.core_contract_blueprints (company_id, name, description, category, is_active)
        VALUES (v_company_id, 'Locação Comercial', 'Modelo padrão DZ23 para locação comercial com cláusulas de benfeitorias', 'locacao', true)
        ON CONFLICT DO NOTHING;

        -- Compra e Venda
        INSERT INTO public.core_contract_blueprints (company_id, name, description, category, is_active)
        VALUES (v_company_id, 'Compra e Venda de Imóvel', 'Modelo padrão DZ23 para transações imobiliárias', 'compra_venda', true)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

-- 3. RESTRIÇÃO TÉCNICA DE PRODUÇÃO (RLS Extra)
-- Garante que o motor de seleção de produção nunca pegue algo não homologado
DROP POLICY IF EXISTS "Company isolation library" ON public.core_legal_library;
CREATE POLICY "Company isolation library" ON public.core_legal_library 
    FOR SELECT USING (
        company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
        AND (
            approval_status = 'producao' 
            OR author_id = auth.uid() 
            OR reviewer_id = auth.uid()
            OR approver_id = auth.uid()
        )
    );

-- 4. ÍNDICES DE BUSCA POR STATUS
CREATE INDEX IF NOT EXISTS idx_library_prod_status ON public.core_legal_library(approval_status) WHERE approval_status = 'producao';
