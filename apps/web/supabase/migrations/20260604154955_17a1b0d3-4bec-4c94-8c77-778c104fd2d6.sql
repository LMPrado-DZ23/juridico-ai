-- 1. Insert Granular Permissions
INSERT INTO public.permissions (name, description) VALUES
  -- CRM
  ('crm.view', 'Visualizar clientes'),
  ('crm.create', 'Cadastrar novos clientes'),
  ('crm.edit', 'Editar dados de clientes'),
  ('crm.delete', 'Excluir clientes'),
  ('crm.export', 'Exportar dados do CRM'),
  -- Processos
  ('process.view', 'Visualizar processos'),
  ('process.create', 'Cadastrar novos processos'),
  ('process.edit', 'Editar processos'),
  ('process.delete', 'Excluir/Arquivar processos'),
  ('process.export', 'Exportar dados de processos'),
  ('process.approve', 'Aprovar movimentações críticas'),
  -- Documentos
  ('document.view', 'Visualizar documentos'),
  ('document.create', 'Upload de documentos'),
  ('document.edit', 'Editar metadados de documentos'),
  ('document.delete', 'Excluir documentos'),
  ('document.export', 'Download/Exportação em massa'),
  -- Agenda
  ('calendar.view', 'Visualizar agenda'),
  ('calendar.create', 'Criar eventos/prazos'),
  ('calendar.edit', 'Editar eventos/prazos'),
  ('calendar.delete', 'Excluir eventos/prazos'),
  -- Contratos
  ('contract.view', 'Visualizar contratos'),
  ('contract.create', 'Criar minutas de contratos'),
  ('contract.edit', 'Editar contratos'),
  ('contract.delete', 'Excluir contratos'),
  ('contract.approve', 'Aprovar/Assinar contratos'),
  -- Financeiro
  ('finance.view', 'Visualizar transações financeiras'),
  ('finance.create', 'Lançar receitas/despesas'),
  ('finance.edit', 'Editar lançamentos'),
  ('finance.delete', 'Excluir lançamentos'),
  ('finance.export', 'Exportar relatórios financeiros'),
  ('finance.approve', 'Aprovar pagamentos/reembolsos'),
  -- IA Jurídica
  ('ai.view', 'Acessar assistente de IA'),
  ('ai.use', 'Utilizar créditos de IA'),
  -- Relatórios
  ('report.view', 'Visualizar relatórios gerenciais'),
  ('report.export', 'Exportar relatórios customizados'),
  -- Configurações
  ('settings.view', 'Visualizar configurações da empresa'),
  ('settings.edit', 'Alterar configurações/usuários')
ON CONFLICT (name) DO NOTHING;

-- 2. Create a function to assign permissions to roles automatically
CREATE OR REPLACE FUNCTION public.assign_permissions_to_role(target_company_id UUID, role_name TEXT, permission_patterns TEXT[])
RETURNS void AS $$
BEGIN
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT r.id, p.id
    FROM public.roles r
    CROSS JOIN public.permissions p
    WHERE r.company_id = target_company_id 
    AND r.name = role_name
    AND (
        EXISTS (SELECT 1 FROM unnest(permission_patterns) pattern WHERE p.name LIKE pattern)
    )
    ON CONFLICT DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Seed permissions for existing companies/roles
DO $$
DECLARE
    comp RECORD;
BEGIN
    FOR comp IN SELECT id FROM public.companies LOOP
        -- Super Admin: Everything
        PERFORM public.assign_permissions_to_role(comp.id, 'Super Admin', ARRAY['%']);
        
        -- Administrador: Most things except high-level settings maybe?
        PERFORM public.assign_permissions_to_role(comp.id, 'Administrador', ARRAY['crm.%', 'process.%', 'document.%', 'calendar.%', 'contract.%', 'finance.%', 'ai.%', 'report.%', 'settings.%']);
        
        -- Advogado: Focus on Legal/CRM
        PERFORM public.assign_permissions_to_role(comp.id, 'Advogado', ARRAY['crm.view', 'crm.create', 'crm.edit', 'process.%', 'document.%', 'calendar.%', 'contract.%', 'ai.%']);
        
        -- Financeiro: Focus on Finance/Reports
        PERFORM public.assign_permissions_to_role(comp.id, 'Financeiro', ARRAY['finance.%', 'report.view', 'crm.view', 'contract.view']);
        
        -- Cliente: Only view own portal (simplified patterns)
        PERFORM public.assign_permissions_to_role(comp.id, 'Cliente', ARRAY['crm.view', 'process.view', 'document.view', 'calendar.view']);
    END LOOP;
END $$;
