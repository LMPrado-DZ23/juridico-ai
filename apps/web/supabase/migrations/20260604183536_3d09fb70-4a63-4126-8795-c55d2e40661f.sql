-- 1. Configurações de Caixa Postal Gmail
CREATE TABLE public.gmail_sync_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) UNIQUE,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    is_auto_sync_enabled BOOLEAN DEFAULT false,
    sync_received BOOLEAN DEFAULT true,
    sync_sent BOOLEAN DEFAULT true,
    last_message_id TEXT, -- Para controle de sincronização incremental
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Mensagens do Gmail (Cache Local e Vinculação)
CREATE TABLE public.gmail_messages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    google_message_id TEXT NOT NULL,
    google_thread_id TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    subject TEXT,
    from_address TEXT,
    to_address TEXT,
    body_html TEXT,
    snippet TEXT,
    has_attachments BOOLEAN DEFAULT false,
    received_at TIMESTAMP WITH TIME ZONE,
    
    -- Vinculações sistêmicas
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    process_id UUID REFERENCES public.processes(id) ON DELETE SET NULL,
    contract_id UUID REFERENCES public.contracts(id) ON DELETE SET NULL,
    document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
    
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(google_message_id, user_id)
);

-- 3. Anexos de E-mail
CREATE TABLE public.gmail_attachments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    message_id UUID NOT NULL REFERENCES public.gmail_messages(id) ON DELETE CASCADE,
    google_attachment_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    mime_type TEXT,
    size_bytes INTEGER,
    storage_path TEXT, -- Se baixado para o sistema
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Auditoria de E-mail
CREATE TABLE public.gmail_audit_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    action TEXT NOT NULL CHECK (action IN ('sync', 'send', 'reply', 'link_entity', 'download_attachment')),
    google_message_id TEXT,
    entity_type TEXT,
    entity_id UUID,
    status TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. Grants e RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gmail_sync_settings TO authenticated;
GRANT ALL ON public.gmail_sync_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gmail_messages TO authenticated;
GRANT ALL ON public.gmail_messages TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gmail_attachments TO authenticated;
GRANT ALL ON public.gmail_attachments TO service_role;
GRANT SELECT, INSERT ON public.gmail_audit_logs TO authenticated;
GRANT ALL ON public.gmail_audit_logs TO service_role;

ALTER TABLE public.gmail_sync_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gmail_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gmail_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gmail_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own gmail settings" ON public.gmail_sync_settings FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users manage own gmail messages" ON public.gmail_messages FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users view own gmail attachments" ON public.gmail_attachments FOR SELECT USING (EXISTS (SELECT 1 FROM public.gmail_messages m WHERE m.id = message_id AND m.user_id = auth.uid()));
CREATE POLICY "Users view own gmail audit" ON public.gmail_audit_logs FOR SELECT USING (user_id = auth.uid());