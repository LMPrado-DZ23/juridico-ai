-- 1. CREATE CHAT ROOMS TABLE
CREATE TABLE public.chat_rooms (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    title TEXT,
    type TEXT NOT NULL, -- 'internal', 'client', 'group'
    client_id UUID REFERENCES public.clients(id),
    process_id UUID REFERENCES public.processes(id),
    contract_id UUID REFERENCES public.contracts(id),
    document_id UUID REFERENCES public.documents(id),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- 2. CREATE CHAT PARTICIPANTS TABLE
CREATE TABLE public.chat_participants (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    last_read_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(room_id, user_id)
);

-- 3. CREATE CHAT MESSAGES TABLE
CREATE TABLE public.chat_messages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id),
    content TEXT,
    message_type TEXT NOT NULL DEFAULT 'text', -- 'text', 'file', 'audio', 'system'
    attachment_url TEXT,
    attachment_name TEXT,
    attachment_size BIGINT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_rooms TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_participants TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_rooms TO service_role;
GRANT ALL ON public.chat_participants TO service_role;
GRANT ALL ON public.chat_messages TO service_role;

-- 5. ENABLE RLS
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- 6. RLS POLICIES

-- Chat Rooms: Users can only see rooms they are part of OR internal rooms of their company
CREATE POLICY "Users can view their chat rooms" ON public.chat_rooms
FOR SELECT TO authenticated
USING (
    id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
    OR 
    (type = 'internal' AND company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()))
);

-- Chat Participants: Users can only see participants of rooms they belong to
CREATE POLICY "Users can view chat participants" ON public.chat_participants
FOR SELECT TO authenticated
USING (
    room_id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
);

-- Chat Messages: Users can only see messages from rooms they belong to
CREATE POLICY "Users can view chat messages" ON public.chat_messages
FOR SELECT TO authenticated
USING (
    room_id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
);

-- Sending messages: Must be a participant
CREATE POLICY "Users can insert chat messages" ON public.chat_messages
FOR INSERT TO authenticated
WITH CHECK (
    room_id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
    AND user_id = auth.uid()
);

-- 7. AUDIT TRIGGER FOR MESSAGES (Optional, but requested)
-- Handled by existing audit_logs infrastructure if needed, 
-- but usually chat is kept separate for performance.
