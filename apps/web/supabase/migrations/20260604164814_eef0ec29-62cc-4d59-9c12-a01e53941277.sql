-- External Process Sources (Tribunals/Systems)
CREATE TABLE public.process_sources (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    name TEXT NOT NULL, -- e.g., "PJE TRF3", "e-SAJ TJSP"
    source_type TEXT NOT NULL, -- "tribunal_portal", "api_provider"
    base_url TEXT,
    config JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Process Sync Logs (Tracking background jobs)
CREATE TABLE public.process_sync_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    process_id UUID REFERENCES public.processes(id) ON DELETE CASCADE,
    source_id UUID REFERENCES public.process_sources(id),
    status TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    finished_at TIMESTAMP WITH TIME ZONE,
    items_synced INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Captured Process Updates (Movements, Publications, Documents)
CREATE TABLE public.process_updates (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    process_id UUID NOT NULL REFERENCES public.processes(id) ON DELETE CASCADE,
    update_type TEXT NOT NULL CHECK (update_type IN ('movement', 'publication', 'document', 'deadline')),
    external_id TEXT, -- ID from the external system
    title TEXT NOT NULL,
    description TEXT,
    update_date TIMESTAMP WITH TIME ZONE NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb, -- Store specific data like PDF URLs or publication text
    is_processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMP WITH TIME ZONE,
    processed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_sources TO authenticated;
GRANT ALL ON public.process_sources TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_sync_logs TO authenticated;
GRANT ALL ON public.process_sync_logs TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_updates TO authenticated;
GRANT ALL ON public.process_updates TO service_role;

-- RLS
ALTER TABLE public.process_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_updates ENABLE ROW LEVEL SECURITY;

-- Multi-tenant Policies
CREATE POLICY "Users can manage company process sources" ON public.process_sources
    FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can view company process sync logs" ON public.process_sync_logs
    FOR SELECT USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage company process updates" ON public.process_updates
    FOR ALL USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- Triggers
CREATE TRIGGER update_process_sources_updated_at BEFORE UPDATE ON public.process_sources FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_process_updates_process ON public.process_updates(process_id);
CREATE INDEX idx_process_updates_type ON public.process_updates(update_type);
CREATE INDEX idx_process_updates_processed ON public.process_updates(is_processed);
CREATE INDEX idx_process_sync_logs_process ON public.process_sync_logs(process_id);
