-- 1. Taxas de Fornecedores
CREATE TABLE public.finops_provider_rates (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    provider TEXT NOT NULL, -- openai, anthropic, whatsapp, ocr, storage, db, signature
    resource_type TEXT NOT NULL, -- token_in, token_out, message, page, gb, row, document
    unit_price NUMERIC(10, 6) NOT NULL,
    currency TEXT DEFAULT 'USD',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(provider, resource_type)
);

-- 2. Logs de Consumo FinOps
CREATE TABLE public.finops_usage_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID REFERENCES auth.users(id),
    provider TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    quantity NUMERIC(15, 4) NOT NULL,
    cost_estimated NUMERIC(15, 6) NOT NULL,
    entity_type TEXT, -- process, document, client
    entity_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Orçamentos e Alertas
CREATE TABLE public.finops_budgets (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id) UNIQUE,
    monthly_limit NUMERIC(15, 2) NOT NULL,
    alert_threshold_percent INTEGER DEFAULT 80, -- Alerta em 80%
    is_active BOOLEAN DEFAULT true,
    last_alert_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Inserção de Taxas Iniciais (Estimativas)
INSERT INTO public.finops_provider_rates (provider, resource_type, unit_price) VALUES
('openai', 'token_in', 0.000005),
('openai', 'token_out', 0.000015),
('whatsapp', 'message', 0.050000),
('ocr', 'page', 0.020000),
('signature', 'document', 1.500000),
('storage', 'gb_month', 0.023000),
('db', 'row_stored', 0.000001)
ON CONFLICT DO NOTHING;

-- 5. View de Dashboard FinOps
CREATE OR REPLACE VIEW public.finops_dashboard AS
SELECT 
    company_id,
    SUM(cost_estimated) as total_cost,
    SUM(cost_estimated) FILTER (WHERE provider = 'openai') as ai_cost,
    SUM(cost_estimated) FILTER (WHERE provider = 'whatsapp') as messaging_cost,
    SUM(cost_estimated) FILTER (WHERE provider = 'ocr') as ocr_cost,
    SUM(cost_estimated) FILTER (WHERE provider = 'signature') as signature_cost,
    COUNT(DISTINCT user_id) as active_users,
    (SUM(cost_estimated) / NULLIF(COUNT(DISTINCT user_id), 0)) as cost_per_user
FROM public.finops_usage_logs
WHERE created_at >= date_trunc('month', now())
GROUP BY company_id;

-- 6. RPC para registro de consumo seguro
CREATE OR REPLACE FUNCTION public.log_finops_usage(
    p_provider TEXT,
    p_resource_type TEXT,
    p_quantity NUMERIC,
    p_entity_type TEXT DEFAULT NULL,
    p_entity_id UUID DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'::jsonb
) RETURNS VOID AS $$
DECLARE
    v_unit_price NUMERIC;
    v_company_id UUID;
BEGIN
    SELECT company_id INTO v_company_id FROM public.users WHERE id = auth.uid();
    
    SELECT unit_price INTO v_unit_price 
    FROM public.finops_provider_rates 
    WHERE provider = p_provider AND resource_type = p_resource_type AND is_active = true;
    
    INSERT INTO public.finops_usage_logs (
        company_id, user_id, provider, resource_type, quantity, cost_estimated, entity_type, entity_id, metadata
    ) VALUES (
        v_company_id, auth.uid(), p_provider, p_resource_type, p_quantity, (p_quantity * COALESCE(v_unit_price, 0)), p_entity_type, p_entity_id, p_metadata
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.finops_provider_rates TO authenticated;
GRANT ALL ON public.finops_provider_rates TO service_role;
GRANT SELECT, INSERT ON public.finops_usage_logs TO authenticated;
GRANT ALL ON public.finops_usage_logs TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.finops_budgets TO authenticated;
GRANT ALL ON public.finops_budgets TO service_role;
GRANT EXECUTE ON FUNCTION public.log_finops_usage TO authenticated;

ALTER TABLE public.finops_provider_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finops_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finops_budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage rates" ON public.finops_provider_rates FOR ALL USING (true); -- Usually global or superadmin
CREATE POLICY "Tenant isolation finops_usage" ON public.finops_usage_logs FOR SELECT USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
CREATE POLICY "Tenant isolation finops_budgets" ON public.finops_budgets FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));