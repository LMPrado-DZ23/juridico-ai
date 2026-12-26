-- Note: In a multi-tenant system, roles are company-specific. 
-- However, we can create a function to seed default roles when a company is created.

CREATE OR REPLACE FUNCTION public.seed_default_roles(target_company_id UUID)
RETURNS void AS $$
BEGIN
    INSERT INTO public.roles (company_id, name, description)
    VALUES 
        (target_company_id, 'Super Admin', 'Acesso total ao sistema e configurações globais da empresa'),
        (target_company_id, 'Administrador', 'Gerenciamento administrativo completo'),
        (target_company_id, 'Sócio', 'Visualização total e decisões estratégicas'),
        (target_company_id, 'Advogado', 'Gestão técnica de processos e contratos'),
        (target_company_id, 'Estagiário', 'Auxílio em processos e tarefas administrativas'),
        (target_company_id, 'Financeiro', 'Gestão de contas e transações'),
        (target_company_id, 'Atendimento', 'Interface inicial com clientes'),
        (target_company_id, 'Cliente', 'Acesso restrito ao portal do cliente')
    ON CONFLICT (company_id, name) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Revoke execute from public to be safe
REVOKE EXECUTE ON FUNCTION public.seed_default_roles(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seed_default_roles(UUID) TO authenticated, service_role;
