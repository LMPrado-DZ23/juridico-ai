-- 1. Configurações de Sincronização por Usuário
CREATE TABLE public.google_calendar_sync_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) UNIQUE,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    is_auto_sync_enabled BOOLEAN DEFAULT false,
    google_calendar_id TEXT DEFAULT 'primary',
    sync_audiences BOOLEAN DEFAULT true,
    sync_deadlines BOOLEAN DEFAULT true,
    sync_meetings BOOLEAN DEFAULT true,
    sync_tasks BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Mapeamento de Eventos (Agenda Interna <-> Google)
CREATE TABLE public.google_calendar_events_map (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    internal_event_id UUID NOT NULL, -- Pode referenciar calendar_events, tasks ou process_events
    google_event_id TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    last_modified_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(internal_event_id, google_event_id)
);

-- 3. Ampliação de Lembretes na Agenda
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='calendar_events' AND column_name='reminder_types') THEN
        ALTER TABLE public.calendar_events ADD COLUMN reminder_types TEXT[] DEFAULT ARRAY['email'::text];
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='calendar_events' AND column_name='whatsapp_reminder_sent') THEN
        ALTER TABLE public.calendar_events ADD COLUMN whatsapp_reminder_sent BOOLEAN DEFAULT false;
    END IF;
END $$;

-- 4. Auditoria de Sincronização
CREATE TABLE public.google_sync_audit_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    direction TEXT NOT NULL CHECK (direction IN ('internal_to_google', 'google_to_internal')),
    status TEXT NOT NULL,
    event_count INTEGER DEFAULT 0,
    error_details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. Grants e RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_calendar_sync_settings TO authenticated;
GRANT ALL ON public.google_calendar_sync_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_calendar_events_map TO authenticated;
GRANT ALL ON public.google_calendar_events_map TO service_role;
GRANT SELECT, INSERT ON public.google_sync_audit_logs TO authenticated;
GRANT ALL ON public.google_sync_audit_logs TO service_role;

ALTER TABLE public.google_calendar_sync_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_calendar_events_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_sync_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own sync settings" ON public.google_calendar_sync_settings FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users can manage own event maps" ON public.google_calendar_events_map FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users can view own sync audit" ON public.google_sync_audit_logs FOR SELECT USING (user_id = auth.uid());