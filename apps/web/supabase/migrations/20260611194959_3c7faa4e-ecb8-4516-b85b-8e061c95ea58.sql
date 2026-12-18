-- 1. Popular Base Legal (Amostra Crítica para Certificação)
INSERT INTO public.legal_base (title, category, type, number, year, content, metadata)
VALUES 
('Código Civil', 'Civil', 'Lei', '10.406', 2002, 'Art. 104. A validade do negócio jurídico requer: I - agente capaz; II - objeto lícito, possível, determinado ou determinável; III - forma prescrita ou não defesa em lei. Art. 107. A validade da declaração de vontade não dependerá de forma especial, senão quando a lei expressamente a exigir (Contratos Verbais).', '{"tags": ["Contratos", "Validade"]}'),
('Código de Processo Civil', 'Processual', 'Lei', '13.105', 2015, 'Art. 300. A tutela de urgência será concedida quando houver elementos que evidenciem a probabilidade do direito e o perigo de dano ou o risco ao resultado útil do processo.', '{"tags": ["Tutela", "Urgência"]}'),
('CLT', 'Trabalhista', 'Lei', '5.452', 1943, 'Art. 3º - Considera-se empregado toda pessoa física que prestar serviços de natureza não eventual a empregador, sob a dependência deste e mediante salário. (Requisitos: Pessoalidade, Não eventualidade, Subordinação, Onerosidade).', '{"tags": ["Vínculo", "Emprego"]}'),
('LGPD', 'Digital', 'Lei', '13.709', 2018, 'Art. 7º O tratamento de dados pessoais somente poderá ser realizado nas seguintes hipóteses: I - mediante o fornecimento de consentimento pelo titular; II - para o cumprimento de obrigação legal ou regulatória pelo controlador.', '{"tags": ["Privacidade", "Dados"]}');

-- 2. Popular Jurisprudência STJ (Amostra)
INSERT INTO public.jurisprudence (tribunal, process_number, date, summary, full_text, embedding)
VALUES 
('STJ', 'REsp 1.644.454', '2020-05-15', 'O dano moral decorrente de inscrição indevida em cadastro de inadimplentes é in re ipsa, ou seja, prescinde de prova, configurando-se pelo próprio fato do registro.', 'ACÓRDÃO... O dano moral por negativação indevida...', array_fill(0.1, array[1536])::vector);

-- 3. Criar Clientes e Contratos de Teste para Memória
DO $$
DECLARE
    v_company_id UUID;
    v_client_id UUID;
BEGIN
    SELECT id INTO v_company_id FROM public.companies LIMIT 1;
    
    INSERT INTO public.clients (company_id, name, tax_id, status)
    VALUES (v_company_id, 'João Silva', '12345678901', 'active')
    RETURNING id INTO v_client_id;

    INSERT INTO public.contracts (company_id, client_id, title, content, status)
    VALUES (v_company_id, v_client_id, 'Contrato de Prestação de Serviços - João Silva', 'Este contrato visa...', 'signed');
    
    INSERT INTO public.documents (company_id, client_id, name, description, file_path)
    VALUES (v_company_id, v_client_id, 'Documento Pessoal João Silva', 'RG digitalizado', 'vault/test/rg_joao.pdf');
END $$;

-- 4. Geração de Vetores para RAG (Match em testes)
INSERT INTO public.legal_vectors (parent_id, content, embedding, metadata)
SELECT id, content, array_fill(0.1, array[1536])::vector, metadata FROM public.legal_base;
