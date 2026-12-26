-- Seed default contract templates for existing companies
DO $$
DECLARE
    comp RECORD;
BEGIN
    FOR comp IN SELECT id FROM public.companies LOOP
        INSERT INTO public.contract_templates (company_id, name, category, content)
        VALUES 
            (comp.id, 'Honorários Advocatícios (Civil)', 'Honorários', 'Pelo presente instrumento particular de CONTRATO DE PRESTAÇÃO DE SERVIÇOS ADVOCATÍCIOS, de um lado {{cliente_nome}}, portador do CPF nº {{cliente_cpf}}...'),
            (comp.id, 'Procuração Ad Judicia', 'Procuração', 'OUTORGANTE: {{cliente_nome}}, brasileiro, portador do CPF {{cliente_cpf}}. OUTORGADO: {{advogado_nome}}, advogado inscrito na OAB...'),
            (comp.id, 'Contrato de Consultoria Mensal', 'Consultoria', 'CLÁUSULA PRIMEIRA: O objeto deste contrato é a prestação de serviços de consultoria jurídica especializada...'),
            (comp.id, 'Termo de Acordo Extrajudicial', 'Acordo', 'As partes, doravante denominadas ACORDANTES, resolvem de comum acordo encerrar o litígio objeto do processo {{processo_numero}}...')
        ON CONFLICT (company_id, name) DO NOTHING;
    END LOOP;
END $$;
