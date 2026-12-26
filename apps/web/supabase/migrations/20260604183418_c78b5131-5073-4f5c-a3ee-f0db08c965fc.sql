-- 1. Configurações de Sincronização do Google Drive
CREATE TABLE public.google_drive_sync_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) UNIQUE,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    root_folder_id TEXT, -- ID da pasta principal no Google Drive
    root_folder_name TEXT DEFAULT 'Sofia Juridica Enterprise',
    is_auto_sync_enabled BOOLEAN DEFAULT false,
    folder_structure_created BOOLEAN DEFAULT false,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Mapeamento de Arquivos/Pastas (Sistema <-> Google Drive)
CREATE TABLE public.google_drive_files_map (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    internal_entity_id UUID NOT NULL, -- ID do documento, contrato, processo, etc.
    entity_type TEXT NOT NULL CHECK (entity_type IN ('document', 'contract', 'process', 'client', 'finance', 'folder')),
    google_file_id TEXT NOT NULL,
    google_parent_id TEXT,
    google_webview_link TEXT,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    last_modified_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    version_count INTEGER DEFAULT 1,
    UNIQUE(internal_entity_id, google_file_id)
);

-- 3. Auditoria de Operações no Drive
CREATE TABLE public.google_drive_audit_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    company_id UUID NOT NULL REFERENCES public.companies(id),
    action TEXT NOT NULL CHECK (action IN ('upload', 'download', 'sync', 'share', 'version_create', 'folder_create')),
    entity_type TEXT,
    entity_id UUID,
    google_file_id TEXT,
    status TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Grants e RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_drive_sync_settings TO authenticated;
GRANT ALL ON public.google_drive_sync_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.google_drive_files_map TO authenticated;
GRANT ALL ON public.google_drive_files_map TO service_role;
GRANT SELECT, INSERT ON public.google_drive_audit_logs TO authenticated;
GRANT ALL ON public.google_drive_audit_logs TO service_role;

ALTER TABLE public.google_drive_sync_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_drive_files_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_drive_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own drive settings" ON public.google_drive_sync_settings FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users manage own drive maps" ON public.google_drive_files_map FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users view company drive audit" ON public.google_drive_audit_logs FOR SELECT USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));