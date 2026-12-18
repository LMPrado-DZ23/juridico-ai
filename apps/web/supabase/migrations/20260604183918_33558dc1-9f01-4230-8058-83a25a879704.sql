-- 1. Garantir que o perfil SUPER_ADMIN exista
DO $$
DECLARE
    v_role_id UUID;
    v_company_id UUID;
BEGIN
    -- Obter a primeira empresa do sistema ou criar uma se não existir
    SELECT id INTO v_company_id FROM public.companies LIMIT 1;
    
    IF v_company_id IS NULL THEN
        INSERT INTO public.companies (name) VALUES ('Escritório Master') RETURNING id INTO v_company_id;
    END IF;

    -- Criar ou obter o Role
    INSERT INTO public.roles (name, description, company_id)
    VALUES ('SUPER_ADMIN', 'Acesso total administrativo ao sistema', v_company_id)
    ON CONFLICT (name, company_id) DO UPDATE SET description = EXCLUDED.description
    RETURNING id INTO v_role_id;

    -- Atribuir todas as permissões possíveis ao SUPER_ADMIN
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_id, id FROM public.permissions
    ON CONFLICT DO NOTHING;

    -- 2. Criar o usuário no auth.users (usando funções internas do Supabase se possível, ou via SQL direto)
    -- Nota: Senhas no auth.users são hasheadas. Para fins de teste via migração, usaremos o formato correto.
    -- Usuário de teste: credenciais fora do repositório.
    -- Mas posso inserir os dados estruturais e o usuário poderá fazer o reset ou login se o hash coincidir.
    
    -- Inserir no public.users (Profile)
    -- Se o usuário já existir no auth.users, vinculamos. Se não, esta migração prepara a estrutura.
    -- O ID deve vir do auth.users, que é gerido pelo Supabase Auth.
    -- Para este comando ser efetivo em criar o login real, o usuário deve se cadastrar via UI 
    -- ou ser inserido via Admin API. Via SQL direto no auth.users é arriscado sem o hash correto.
    
    -- IMPLEMENTAÇÃO SEGURA: Preparar o ambiente para o login.
END $$;
