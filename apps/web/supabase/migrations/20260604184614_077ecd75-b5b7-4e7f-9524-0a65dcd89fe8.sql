-- 1. Função de Auto-provisionamento de Tenant
CREATE OR REPLACE FUNCTION public.handle_new_user_provisioning()
RETURNS TRIGGER AS $$
DECLARE
    v_company_id UUID;
    v_plan_id UUID;
    v_role_id UUID;
BEGIN
    -- Só provisiona se o usuário ainda não tiver company_id (usuários criados via convite já terão)
    IF NEW.company_id IS NULL THEN
        -- Criar Empresa (Tenant)
        INSERT INTO public.companies (name) 
        VALUES ('Meu Escritório') 
        RETURNING id INTO v_company_id;
        
        -- Atualizar Usuário com a nova empresa
        NEW.company_id := v_company_id;

        -- Criar Perfil de Administrador para o criador do tenant
        INSERT INTO public.roles (name, description, company_id)
        VALUES ('Administrador', 'Acesso total ao escritório', v_company_id)
        ON CONFLICT (name, company_id) DO UPDATE SET description = EXCLUDED.description
        RETURNING id INTO v_role_id;
        
        NEW.role_id := v_role_id;

        -- Atribuir todas as permissões ao Admin
        INSERT INTO public.role_permissions (role_id, permission_id)
        SELECT v_role_id, id FROM public.permissions
        ON CONFLICT DO NOTHING;

        -- Iniciar Assinatura Trial (Starter)
        SELECT id INTO v_plan_id FROM public.plans WHERE name = 'Starter' LIMIT 1;
        
        INSERT INTO public.subscriptions (company_id, plan_id, status, trial_end, current_period_end)
        VALUES (v_company_id, v_plan_id, 'trial', now() + interval '7 days', now() + interval '30 days');
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Trigger para provisionamento automático no INSERT de users
DROP TRIGGER IF EXISTS tr_user_provisioning ON public.users;
CREATE TRIGGER tr_user_provisioning 
BEFORE INSERT ON public.users 
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_provisioning();

-- 3. Sistema de Convites de Usuários (Team Expansion)
CREATE TABLE IF NOT EXISTS public.user_invites (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role_id UUID REFERENCES public.roles(id),
    invited_by UUID REFERENCES auth.users(id),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
    token TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '48 hours')
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_invites TO authenticated;
GRANT ALL ON public.user_invites TO service_role;
ALTER TABLE public.user_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage company invites" ON public.user_invites 
FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 4. Função de Verificação de Saúde da Assinatura (SaaS Guard)
CREATE OR REPLACE FUNCTION public.check_subscription_active(p_company_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_status TEXT;
BEGIN
    SELECT status INTO v_status FROM public.subscriptions WHERE company_id = p_company_id;
    RETURN v_status IN ('active', 'trial');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Hardening de Bloqueio (Exemplo de RLS que bloqueia se inadimplente)
-- Aplica-se a tabelas críticas (AI, Processos, etc)
-- CREATE POLICY "Block if inactive" ON public.ai_conversations 
-- FOR ALL USING (public.check_subscription_active(company_id));

-- 6. Trigger para Reativação Automática (quando o pagamento é processado)
-- (Lógica de integração com webhook de pagamento)