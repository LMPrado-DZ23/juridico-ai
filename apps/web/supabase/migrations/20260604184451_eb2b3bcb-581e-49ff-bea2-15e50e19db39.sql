-- 1. Tabela de Planos
CREATE TABLE public.plans (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE, -- Starter, Professional, Enterprise
    description TEXT,
    price_monthly NUMERIC(10, 2) NOT NULL,
    price_yearly NUMERIC(10, 2) NOT NULL,
    max_users INTEGER DEFAULT 1,
    max_storage_gb INTEGER DEFAULT 5,
    max_ai_queries INTEGER DEFAULT 100,
    features JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Tabela de Assinaturas
CREATE TABLE public.subscriptions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id) UNIQUE,
    plan_id UUID NOT NULL REFERENCES public.plans(id),
    status TEXT NOT NULL DEFAULT 'trial' CHECK (status IN ('trial', 'active', 'past_due', 'canceled', 'expired')),
    current_period_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT false,
    trial_end TIMESTAMP WITH TIME ZONE,
    payment_method_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Inserção de Planos Iniciais
INSERT INTO public.plans (name, description, price_monthly, price_yearly, max_users, max_storage_gb, max_ai_queries, features) VALUES
('Starter', 'Ideal para advogados autônomos.', 199.00, 1990.00, 1, 5, 100, '["CRM", "Processos", "Sofia Base"]'),
('Professional', 'Para pequenos e médios escritórios.', 499.00, 4990.00, 5, 50, 500, '["CRM", "Processos", "FinOps", "Sofia Enterprise", "Google Workspace"]'),
('Enterprise', 'Poder total para grandes bancas.', 999.00, 9990.00, 999, 500, 5000, '["Tudo Liberado", "API Access", "Suporte 24/7", "Marketplace Privado"]')
ON CONFLICT DO NOTHING;

-- 4. Onboarding Status (no profile)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='onboarding_completed') THEN
        ALTER TABLE public.users ADD COLUMN onboarding_completed BOOLEAN DEFAULT false;
    END IF;
END $$;

-- 5. Grants e RLS
GRANT SELECT ON public.plans TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.subscriptions TO authenticated;
GRANT ALL ON public.plans TO service_role;
GRANT ALL ON public.subscriptions TO service_role;

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view plans" ON public.plans FOR SELECT TO authenticated USING (true);
CREATE POLICY "Tenant view own subscription" ON public.subscriptions FOR SELECT USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 6. View de Limites e Uso
CREATE OR REPLACE VIEW public.subscription_usage_stats AS
SELECT 
    s.company_id,
    p.name as plan_name,
    p.max_users,
    (SELECT COUNT(*) FROM public.users WHERE company_id = s.company_id) as current_users,
    p.max_ai_queries,
    (SELECT COUNT(*) FROM public.ai_messages m JOIN public.ai_conversations c ON m.conversation_id = c.id WHERE c.company_id = s.company_id AND m.role = 'assistant' AND m.created_at >= date_trunc('month', now())) as current_ai_queries
FROM public.subscriptions s
JOIN public.plans p ON s.plan_id = p.id;

GRANT SELECT ON public.subscription_usage_stats TO authenticated;