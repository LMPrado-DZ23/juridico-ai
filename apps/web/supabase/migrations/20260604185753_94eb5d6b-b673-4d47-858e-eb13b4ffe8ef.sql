-- Projuris ADV Integration Tables

CREATE TABLE public.projuris_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    api_key TEXT,
    api_secret TEXT,
    access_token TEXT,
    refresh_token TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT false,
    sync_processes BOOLEAN DEFAULT true,
    sync_clients BOOLEAN DEFAULT true,
    sync_agenda BOOLEAN DEFAULT true,
    sync_documents BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(company_id)
);

CREATE TABLE public.projuris_sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    entity_type TEXT NOT NULL, -- 'process', 'client', 'event', 'document'
    status TEXT NOT NULL, -- 'success', 'failure', 'partial'
    started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    finished_at TIMESTAMP WITH TIME ZONE,
    records_processed INTEGER DEFAULT 0,
    records_created INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    error_message TEXT,
    execution_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.projuris_process_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    projuris_id TEXT NOT NULL,
    process_id UUID NOT NULL REFERENCES public.processes(id) ON DELETE CASCADE,
    last_sync_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(company_id, projuris_id)
);

CREATE TABLE public.projuris_client_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    projuris_id TEXT NOT NULL,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    last_sync_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(company_id, projuris_id)
);

CREATE TABLE public.projuris_event_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    projuris_id TEXT NOT NULL,
    event_id UUID NOT NULL REFERENCES public.calendar_events(id) ON DELETE CASCADE,
    last_sync_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(company_id, projuris_id)
);

-- Grants
GRANT ALL ON public.projuris_settings TO authenticated;
GRANT ALL ON public.projuris_settings TO service_role;
GRANT ALL ON public.projuris_sync_logs TO authenticated;
GRANT ALL ON public.projuris_sync_logs TO service_role;
GRANT ALL ON public.projuris_process_map TO authenticated;
GRANT ALL ON public.projuris_process_map TO service_role;
GRANT ALL ON public.projuris_client_map TO authenticated;
GRANT ALL ON public.projuris_client_map TO service_role;
GRANT ALL ON public.projuris_event_map TO authenticated;
GRANT ALL ON public.projuris_event_map TO service_role;

-- RLS
ALTER TABLE public.projuris_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projuris_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projuris_process_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projuris_client_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projuris_event_map ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation projuris_settings" ON public.projuris_settings
    FOR ALL USING (company_id = get_user_company_id());

CREATE POLICY "Tenant isolation projuris_sync_logs" ON public.projuris_sync_logs
    FOR ALL USING (company_id = get_user_company_id());

CREATE POLICY "Tenant isolation projuris_process_map" ON public.projuris_process_map
    FOR ALL USING (company_id = get_user_company_id());

CREATE POLICY "Tenant isolation projuris_client_map" ON public.projuris_client_map
    FOR ALL USING (company_id = get_user_company_id());

CREATE POLICY "Tenant isolation projuris_event_map" ON public.projuris_event_map
    FOR ALL USING (company_id = get_user_company_id());

-- Updated At Trigger
CREATE TRIGGER update_projuris_settings_updated_at 
    BEFORE UPDATE ON public.projuris_settings 
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
