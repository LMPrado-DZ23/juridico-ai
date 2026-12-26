-- Automation Engine Tables
CREATE TABLE public.automations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    office_id UUID REFERENCES auth.users(id), -- Assuming office owner/admin
    name TEXT NOT NULL,
    description TEXT,
    trigger_type TEXT NOT NULL, -- 'process_status_change', 'hearing_date_reminder', 'contract_signed', etc.
    trigger_config JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.automation_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    automation_id UUID REFERENCES public.automations(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL, -- 'create_task', 'send_notification', 'update_financial', etc.
    action_config JSONB DEFAULT '{}'::jsonb,
    sequence_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.automation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    automation_id UUID REFERENCES public.automations(id) ON DELETE SET NULL,
    trigger_event TEXT NOT NULL,
    status TEXT NOT NULL, -- 'success', 'failed'
    details JSONB,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grant access
GRANT SELECT, INSERT, UPDATE, DELETE ON public.automations TO authenticated;
GRANT ALL ON public.automations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.automation_actions TO authenticated;
GRANT ALL ON public.automation_actions TO service_role;
GRANT SELECT, INSERT ON public.automation_logs TO authenticated;
GRANT ALL ON public.automation_logs TO service_role;

-- Enable RLS
ALTER TABLE public.automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_logs ENABLE ROW LEVEL SECURITY;

-- Policies (Simplified: owner can manage)
CREATE POLICY "Users can manage their own automations" ON public.automations
    FOR ALL USING (auth.uid() = office_id);

CREATE POLICY "Users can manage actions of their automations" ON public.automation_actions
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.automations WHERE id = automation_actions.automation_id AND office_id = auth.uid()
    ));

CREATE POLICY "Users can view logs of their automations" ON public.automation_logs
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.automations WHERE id = automation_logs.automation_id AND office_id = auth.uid()
    ));

-- Updated at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_automations_updated_at BEFORE UPDATE ON public.automations
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();