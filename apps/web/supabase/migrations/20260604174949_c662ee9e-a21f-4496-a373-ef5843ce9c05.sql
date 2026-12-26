-- Data Room Tables
CREATE TABLE public.data_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    office_id UUID REFERENCES auth.users(id),
    client_id UUID, -- References profiles/clients table
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.data_room_folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    data_room_id UUID REFERENCES public.data_rooms(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- 'Documentos', 'Contratos', 'Processos', 'Financeiro', 'Assinaturas', 'Mensagens'
    parent_id UUID REFERENCES public.data_room_folders(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.data_room_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    folder_id UUID REFERENCES public.data_room_folders(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    file_path TEXT NOT NULL, -- Storage path
    file_size BIGINT,
    content_type TEXT,
    uploaded_by UUID REFERENCES auth.users(id),
    is_protected BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.data_room_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_id UUID REFERENCES public.data_room_files(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES public.data_room_folders(id) ON DELETE CASCADE,
    access_key TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
    password_hash TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    max_downloads INTEGER,
    current_downloads INTEGER DEFAULT 0,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.data_room_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    share_id UUID REFERENCES public.data_room_shares(id) ON DELETE SET NULL,
    file_id UUID REFERENCES public.data_room_files(id) ON DELETE CASCADE,
    user_id UUID, -- Optional: if authenticated
    action TEXT NOT NULL, -- 'view', 'download', 'share'
    ip_address TEXT,
    user_agent TEXT,
    accessed_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.data_rooms TO authenticated;
GRANT ALL ON public.data_rooms TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.data_room_folders TO authenticated;
GRANT ALL ON public.data_room_folders TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.data_room_files TO authenticated;
GRANT ALL ON public.data_room_files TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.data_room_shares TO authenticated;
GRANT ALL ON public.data_room_shares TO service_role;
GRANT SELECT, INSERT ON public.data_room_access_logs TO authenticated;
GRANT ALL ON public.data_room_access_logs TO service_role;

-- RLS
ALTER TABLE public.data_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_room_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_room_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_room_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_room_access_logs ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage their data rooms" ON public.data_rooms
    FOR ALL USING (auth.uid() = office_id OR auth.uid() = client_id);

CREATE POLICY "Users can manage folders in their data rooms" ON public.data_room_folders
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.data_rooms WHERE id = data_room_folders.data_room_id 
        AND (office_id = auth.uid() OR client_id = auth.uid())
    ));

CREATE POLICY "Users can manage files in their folders" ON public.data_room_files
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.data_room_folders f
        JOIN public.data_rooms dr ON f.data_room_id = dr.id
        WHERE f.id = data_room_files.folder_id AND (dr.office_id = auth.uid() OR dr.client_id = auth.uid())
    ));

CREATE POLICY "Office can manage shares" ON public.data_room_shares
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.data_room_files f
        JOIN public.data_room_folders fo ON f.folder_id = fo.id
        JOIN public.data_rooms dr ON fo.data_room_id = dr.id
        WHERE f.id = data_room_shares.file_id AND dr.office_id = auth.uid()
    ));

CREATE POLICY "Anyone with valid share can read shares" ON public.data_room_shares
    FOR SELECT USING (expires_at IS NULL OR expires_at > now());

CREATE POLICY "Logs viewable by office" ON public.data_room_access_logs
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.data_room_files f
        JOIN public.data_room_folders fo ON f.folder_id = fo.id
        JOIN public.data_rooms dr ON fo.data_room_id = dr.id
        WHERE f.id = data_room_access_logs.file_id AND dr.office_id = auth.uid()
    ));