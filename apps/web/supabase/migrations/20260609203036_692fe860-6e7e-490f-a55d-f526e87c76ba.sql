-- 1. TABELA DE PLANOS
CREATE TABLE public.core_subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL, -- free, starter, pro, business, enterprise
    name TEXT NOT NULL,
    price_monthly NUMERIC(10,2) NOT NULL,
    price_yearly NUMERIC(10,2) NOT NULL,
    config JSONB NOT NULL, -- PlanLimits structure
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. CONSUMO DA EMPRESA (Real-time monitoring)
CREATE TABLE public.core_company_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID UNIQUE NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    plan_code TEXT NOT NULL DEFAULT 'free',
    docs_generated_this_month INTEGER DEFAULT 0,
    signatures_this_month INTEGER DEFAULT 0,
    ai_tokens_this_month BIGINT DEFAULT 0,
    storage_bytes_used BIGINT DEFAULT 0,
    billing_cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.core_subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_company_usage ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.core_subscription_plans TO authenticated;
GRANT ALL ON public.core_company_usage TO service_role;
GRANT SELECT ON public.core_company_usage TO authenticated;

-- Usuários só veem o plano deles e a tabela geral de planos
CREATE POLICY "Users view global plans" ON public.core_subscription_plans FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users view own usage" ON public.core_company_usage FOR SELECT TO authenticated USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 3. TRIGGER DE RESET MENSAL (Simplificado)
CREATE OR REPLACE FUNCTION public.check_usage_limits(p_company_id UUID, p_metric TEXT, p_increment INTEGER DEFAULT 1)
RETURNS BOOLEAN AS $$
DECLARE
    v_limit INTEGER;
    v_current INTEGER;
    v_plan_code TEXT;
BEGIN
    SELECT plan_code INTO v_plan_code FROM public.core_company_usage WHERE company_id = p_company_id;
    
    -- Exemplo para assinaturas
    IF p_metric = 'signatures' THEN
        -- Aqui buscaríamos o limite no JSON do plano
        RETURN true; -- Placeholder para lógica de bloqueio
    END IF;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. CARGA INICIAL DE PLANOS
INSERT INTO public.core_subscription_plans (code, name, price_monthly, price_yearly, config)
VALUES 
('free', 'Gratuito', 0, 0, '{"monthly_documents": 2, "signatures_per_month": 2, "vault_storage_gb": 0.5, "ai_tokens_monthly": 10000, "max_users": 1}'),
('starter', 'Starter', 199, 1990, '{"monthly_documents": 10, "signatures_per_month": 10, "vault_storage_gb": 2, "ai_tokens_monthly": 50000, "max_users": 3}'),
('pro', 'Pro', 499, 4990, '{"monthly_documents": 50, "signatures_per_month": 50, "vault_storage_gb": 10, "ai_tokens_monthly": 200000, "max_users": 10}'),
('business', 'Business', 1299, 12990, '{"monthly_documents": 200, "signatures_per_month": 200, "vault_storage_gb": 50, "ai_tokens_monthly": 1000000, "max_users": 30}');
