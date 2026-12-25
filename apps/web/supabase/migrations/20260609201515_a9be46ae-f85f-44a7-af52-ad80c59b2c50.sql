-- 1. CARGA DA BIBLIOTECA JURÍDICA DZ23 (Cláusulas Padrão)
DO $$
DECLARE
    v_company_id UUID;
    v_user_id UUID;
    v_blueprint_id UUID;
    v_cl_qualif UUID;
    v_cl_objeto UUID;
    v_cl_prazo UUID;
    v_cl_valor UUID;
    v_cl_foro UUID;
BEGIN
    SELECT id INTO v_company_id FROM public.companies LIMIT 1;
    SELECT id INTO v_user_id FROM public.users WHERE company_id = v_company_id LIMIT 1;
    SELECT id INTO v_blueprint_id FROM public.core_contract_blueprints WHERE category = 'locacao' AND name = 'Locação Residencial' LIMIT 1;

    IF v_company_id IS NOT NULL AND v_user_id IS NOT NULL THEN
        
        -- QUALIFICAÇÃO
        INSERT INTO public.core_legal_library (company_id, title, content, risk_level, category, subcategory, legal_base, approval_status, author_id, approver_id)
        VALUES (v_company_id, 'Qualificação Padrão Pessoa Física', 'LOCADOR: {{locador_nome}}, {{locador_nacionalidade}}, {{locador_estado_civil}}, portador do RG nº {{locador_rg}} e CPF nº {{locador_cpf}}. LOCATÁRIO: {{locatario_nome}}, {{locatario_nacionalidade}}, {{locatario_estado_civil}}, portador do RG nº {{locatario_rg}} e CPF nº {{locatario_cpf}}.', 'baixo', 'qualificacao', 'pf', 'Art. 104, Código Civil', 'producao', v_user_id, v_user_id)
        RETURNING id INTO v_cl_qualif;

        -- OBJETO
        INSERT INTO public.core_legal_library (company_id, title, content, risk_level, category, subcategory, legal_base, approval_status, author_id, approver_id)
        VALUES (v_company_id, 'Objeto: Locação Residencial', 'O presente contrato tem por objeto a locação do imóvel residencial situado na {{imovel_endereco}}, com as seguintes características: {{imovel_descricao}}.', 'baixo', 'objeto', 'residencial', 'Art. 565, Código Civil', 'producao', v_user_id, v_user_id)
        RETURNING id INTO v_cl_objeto;

        -- PRAZO
        INSERT INTO public.core_legal_library (company_id, title, content, risk_level, category, subcategory, legal_base, approval_status, author_id, approver_id)
        VALUES (v_company_id, 'Prazo de 30 Meses (Padrão)', 'O prazo da locação é de 30 (trinta) meses, com início em {{data_inicio}} e término em {{data_fim}}, data em que o LOCATÁRIO se obriga a restituir o imóvel livre de pessoas e bens.', 'baixo', 'prazo', '30_meses', 'Art. 46, Lei 8.245/91', 'producao', v_user_id, v_user_id)
        RETURNING id INTO v_cl_prazo;

        -- VALOR E REAJUSTE
        INSERT INTO public.core_legal_library (company_id, title, content, risk_level, category, subcategory, legal_base, approval_status, author_id, approver_id)
        VALUES (v_company_id, 'Valor do Aluguel e Reajuste IPCA', 'O aluguel mensal é de R$ {{valor_aluguel}}, a ser pago todo dia {{dia_vencimento}}. O reajuste será anual com base na variação positiva do IPCA/IBGE.', 'baixo', 'financeiro', 'aluguel_reajuste', 'Lei 10.192/01', 'producao', v_user_id, v_user_id)
        RETURNING id INTO v_cl_valor;

        -- FORO
        INSERT INTO public.core_legal_library (company_id, title, content, risk_level, category, subcategory, legal_base, approval_status, author_id, approver_id)
        VALUES (v_company_id, 'Foro da Comarca do Imóvel', 'As partes elegem o foro da Comarca de {{imovel_cidade}}/{{imovel_uf}} para dirimir quaisquer dúvidas oriundas deste contrato.', 'baixo', 'disposicoes_gerais', 'foro', 'Art. 58, V, Lei 8.245/91', 'producao', v_user_id, v_user_id)
        RETURNING id INTO v_cl_foro;

        -- 2. REGRAS DETERMINÍSTICAS (Vincular ao Blueprint de Locação Residencial)
        IF v_blueprint_id IS NOT NULL THEN
            INSERT INTO public.core_clause_selection_rules (company_id, blueprint_id, clause_category, risk_profile, required_clause_id, priority)
            VALUES 
                (v_company_id, v_blueprint_id, 'qualificacao', 'baixo', v_cl_qualif, 1),
                (v_company_id, v_blueprint_id, 'objeto', 'baixo', v_cl_objeto, 2),
                (v_company_id, v_blueprint_id, 'prazo', 'baixo', v_cl_prazo, 3),
                (v_company_id, v_blueprint_id, 'financeiro', 'baixo', v_cl_valor, 4),
                (v_company_id, v_blueprint_id, 'disposicoes_gerais', 'baixo', v_cl_foro, 5);
        END IF;

    END IF;
END $$;
