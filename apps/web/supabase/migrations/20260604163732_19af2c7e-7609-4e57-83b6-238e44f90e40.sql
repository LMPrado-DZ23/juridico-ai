-- Legal Memory Table (Semantic knowledge)
CREATE TABLE public.ai_memories (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- Scoping (Optional links to entities)
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
    process_id UUID REFERENCES public.processes(id) ON DELETE CASCADE,
    contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
    document_id UUID REFERENCES public.documents(id) ON DELETE CASCADE,
    
    -- Content & Type
    content TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('temporary', 'permanent', 'business_rule', 'preference', 'fact')),
    scope TEXT NOT NULL CHECK (scope IN ('global', 'company', 'user', 'client', 'process', 'contract', 'document')),
    
    -- Meta Information
    relevance_score FLOAT DEFAULT 1.0, -- 0.0 to 1.0
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    access_count INTEGER DEFAULT 1,
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Lifespan for temporary memories
    expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_memories TO authenticated;
GRANT ALL ON public.ai_memories TO service_role;

-- RLS
ALTER TABLE public.ai_memories ENABLE ROW LEVEL SECURITY;

-- Multi-tenant Policies
CREATE POLICY "Users can view memories they have access to" 
ON public.ai_memories FOR SELECT 
USING (
    company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid())
);

CREATE POLICY "Users can manage their own memories or company memories" 
ON public.ai_memories FOR ALL 
USING (
    user_id = auth.uid() OR 
    (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()) AND scope = 'company')
);

-- Triggers
CREATE TRIGGER update_ai_memories_updated_at 
BEFORE UPDATE ON public.ai_memories 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX idx_ai_memories_company ON public.ai_memories(company_id);
CREATE INDEX idx_ai_memories_client ON public.ai_memories(client_id);
CREATE INDEX idx_ai_memories_process ON public.ai_memories(process_id);
CREATE INDEX idx_ai_memories_scope ON public.ai_memories(scope);
CREATE INDEX idx_ai_memories_relevance ON public.ai_memories(relevance_score DESC);

-- Function to retrieve contextual memory
CREATE OR REPLACE FUNCTION public.get_contextual_memories(
    p_company_id UUID,
    p_user_id UUID,
    p_client_id UUID DEFAULT NULL,
    p_process_id UUID DEFAULT NULL,
    p_limit INTEGER DEFAULT 10
) RETURNS SETOF public.ai_memories AS $$
BEGIN
    RETURN QUERY
    SELECT *
    FROM public.ai_memories
    WHERE company_id = p_company_id
      AND (
          scope = 'company' 
          OR (scope = 'user' AND user_id = p_user_id)
          OR (scope = 'client' AND client_id = p_client_id)
          OR (scope = 'process' AND process_id = p_process_id)
      )
      AND (expires_at IS NULL OR expires_at > now())
    ORDER BY relevance_score DESC, last_accessed_at DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
