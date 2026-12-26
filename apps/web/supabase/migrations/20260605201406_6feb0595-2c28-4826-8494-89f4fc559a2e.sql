-- 1. Plans Management
CREATE TABLE IF NOT EXISTS public.master_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10,2) NOT NULL,
  features JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Subscriptions Management
CREATE TABLE IF NOT EXISTS public.master_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id),
  plan_id UUID NOT NULL REFERENCES public.master_plans(id),
  status TEXT NOT NULL DEFAULT 'active', -- active, past_due, canceled
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Global System Settings
CREATE TABLE IF NOT EXISTS public.global_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Permissions for Master Panel
INSERT INTO public.permissions (name, description) VALUES
  ('master.view', 'Acesso ao Painel Master'),
  ('master.users.manage', 'Gerenciar usuários globalmente'),
  ('master.companies.manage', 'Gerenciar empresas/tenants'),
  ('master.plans.manage', 'Gerenciar planos e assinaturas'),
  ('master.audit.view', 'Visualizar logs de auditoria master'),
  ('master.ai.monitor', 'Monitorar uso de IA global')
ON CONFLICT (name) DO NOTHING;

-- Assign to Super Admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000002', id 
FROM public.permissions 
WHERE name LIKE 'master.%'
ON CONFLICT DO NOTHING;

-- 5. Seed Initial Plans
INSERT INTO public.master_plans (name, description, price_monthly, features) VALUES
  ('Starter', 'Plano inicial para pequenos escritórios', 299.00, '{"peças": 10, "ocr": 50, "buscas": 20}'),
  ('Profissional', 'Otimizado para alta produtividade', 599.00, '{"peças": 50, "ocr": 200, "buscas": 100}'),
  ('Escritório', 'Foco em gestão de grandes bancas', 1499.00, '{"peças": 200, "ocr": 1000, "buscas": 500}')
ON CONFLICT DO NOTHING;

-- 6. Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.master_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.master_subscriptions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.global_settings TO authenticated;

ALTER TABLE public.master_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_settings ENABLE ROW LEVEL SECURITY;

-- Only Super Admins can manage these tables via RLS
CREATE POLICY "Master access only" ON public.master_plans
  TO authenticated USING (EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON u.role_id = r.id WHERE u.id = auth.uid() AND r.name = 'Super Admin'));

CREATE POLICY "Master access only" ON public.master_subscriptions
  TO authenticated USING (EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON u.role_id = r.id WHERE u.id = auth.uid() AND r.name = 'Super Admin'));

CREATE POLICY "Master access only" ON public.global_settings
  TO authenticated USING (EXISTS (SELECT 1 FROM public.users u JOIN public.roles r ON u.role_id = r.id WHERE u.id = auth.uid() AND r.name = 'Super Admin'));
