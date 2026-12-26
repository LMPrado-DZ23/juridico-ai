-- Ensure ai_folders exists
CREATE TABLE IF NOT EXISTS public.ai_folders (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    name TEXT NOT NULL,
    color TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Update ai_conversations if needed
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='folder_id') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN folder_id UUID REFERENCES public.ai_folders(id) ON DELETE SET NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='is_pinned') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN is_pinned BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='is_favorite') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN is_favorite BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='model_provider') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN model_provider TEXT NOT NULL DEFAULT 'openai';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='model_name') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN model_name TEXT NOT NULL DEFAULT 'gpt-4o';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='system_prompt') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN system_prompt TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_conversations' AND column_name='metadata') THEN
        ALTER TABLE public.ai_conversations ADD COLUMN metadata JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- Update ai_messages if needed
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='tokens_count') THEN
        ALTER TABLE public.ai_messages ADD COLUMN tokens_count INTEGER;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='ai_messages' AND column_name='metadata') THEN
        ALTER TABLE public.ai_messages ADD COLUMN metadata JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- Ensure ai_context exists
CREATE TABLE IF NOT EXISTS public.ai_context (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
    entity_type TEXT NOT NULL, -- client, process, contract, financial, document
    entity_id UUID NOT NULL,
    content_snapshot JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Ensure ai_memory exists
CREATE TABLE IF NOT EXISTS public.ai_memory (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    key TEXT NOT NULL,
    value JSONB NOT NULL,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(company_id, key)
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_folders TO authenticated;
GRANT ALL ON public.ai_folders TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_context TO authenticated;
GRANT ALL ON public.ai_context TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_memory TO authenticated;
GRANT ALL ON public.ai_memory TO service_role;

-- RLS Enable
ALTER TABLE public.ai_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_context ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_memory ENABLE ROW LEVEL SECURITY;

-- Policies (using DO blocks to avoid errors if they already exist)
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can manage their own AI folders') THEN
        CREATE POLICY "Users can manage their own AI folders" ON public.ai_folders FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can manage context in their conversations') THEN
        CREATE POLICY "Users can manage context in their conversations" ON public.ai_context FOR ALL USING (conversation_id IN (SELECT id FROM public.ai_conversations WHERE user_id = auth.uid())) WITH CHECK (conversation_id IN (SELECT id FROM public.ai_conversations WHERE user_id = auth.uid()));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view memory of their company') THEN
        CREATE POLICY "Users can view memory of their company" ON public.ai_memory FOR SELECT USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can manage memory of their company') THEN
        CREATE POLICY "Users can manage memory of their company" ON public.ai_memory FOR ALL WITH CHECK (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));
    END IF;
END $$;

-- Trigger for ai_folders updated_at
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_ai_folders_updated_at') THEN
        CREATE TRIGGER update_ai_folders_updated_at BEFORE UPDATE ON public.ai_folders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_ai_memory_updated_at') THEN
        CREATE TRIGGER update_ai_memory_updated_at BEFORE UPDATE ON public.ai_memory FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
END $$;
