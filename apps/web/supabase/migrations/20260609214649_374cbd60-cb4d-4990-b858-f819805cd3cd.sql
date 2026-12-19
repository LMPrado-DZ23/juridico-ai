-- Core Subscriptions Table
CREATE TABLE IF NOT EXISTS public.core_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES public.core_subscription_plans(id),
    status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'incomplete', 'trialing')),
    billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT false,
    external_customer_id TEXT, -- Stripe/Paddle Customer ID
    external_subscription_id TEXT, -- Stripe/Paddle Sub ID
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_company ON public.core_subscriptions(company_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_external_id ON public.core_subscriptions(external_subscription_id);

-- Core Subscription Events (Audit & Telemetry)
CREATE TABLE IF NOT EXISTS public.core_subscription_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id),
    user_id UUID REFERENCES auth.users(id),
    event_type TEXT NOT NULL,
    external_event_id TEXT,
    payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.core_subscriptions TO authenticated;
GRANT ALL ON public.core_subscriptions TO service_role;
GRANT SELECT, INSERT ON public.core_subscription_events TO authenticated;
GRANT ALL ON public.core_subscription_events TO service_role;

-- RLS
ALTER TABLE public.core_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_subscription_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own company subscription" ON public.core_subscriptions
    FOR SELECT USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can view their own company subscription events" ON public.core_subscription_events
    FOR SELECT USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_core_subscriptions_updated_at
    BEFORE UPDATE ON public.core_subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
