-- 1. Configurações de Sincronização de Contatos
CREATE TABLE public.google_contacts_sync_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) UNIQUE,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    is_auto_sync_enabled BOOLEAN DEFAULT false,
    duplicate_handling TEXT DEFAULT 'manual' CHECK (duplicate_handling IN ('manual', 'merge', 'skip')),
    sync_direction TEXT DEFAULT 'bidirectional' CHECK (sync_direction IN ('crm_to_google', 'google_to_crm', 'bidirectional')),
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Mapeamento de Contatos (CRM <-> Google)
CREATE TABLE public.google_contacts_map (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    google_contact_id TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    google_etag TEXT,
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(client_id, google_contact_id)
);

-- 3. Registro de Duplicidades Encontradas
CREATE TABLE public.google_contacts_duplicates (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    crm_client_id UUID REFERENCES public.clients(id),
    google_contact_id TEXT NOT NULL,
    google_contact_data JSONB NOT NULL,
    similarity_score FLOAT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'ignored')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Grants e RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_contacts_sync_settings TO authenticated;
GRANT ALL ON public.google_contacts_sync_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_contacts_map TO authenticated;
GRANT ALL ON public.google_contacts_map TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_contacts_duplicates TO authenticated;
GRANT ALL ON public.google_contacts_duplicates TO service_role;

ALTER TABLE public.google_contacts_sync_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_contacts_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_contacts_duplicates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own contact settings" ON public.google_contacts_sync_settings FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users manage own contact maps" ON public.google_contacts_map FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users view company duplicates" ON public.google_contacts_duplicates FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));