-- 1. WHATSAPP INSTANCES (Connection Management)
CREATE TABLE public.whatsapp_instances (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    name TEXT NOT NULL,
    provider TEXT NOT NULL, -- 'meta', 'evolution', 'wppconnect'
    status TEXT NOT NULL DEFAULT 'disconnected', -- 'connected', 'disconnected', 'pairing'
    api_url TEXT,
    api_key TEXT,
    webhook_url TEXT,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. WHATSAPP TEMPLATES (Legal Notifications)
CREATE TABLE public.whatsapp_templates (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- 'deadline', 'hearing', 'signature', 'financial', 'custom'
    content TEXT NOT NULL,
    external_id TEXT, -- Template ID on provider (especially for Meta)
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    variables JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. WHATSAPP MESSAGES (History)
CREATE TABLE public.whatsapp_messages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    instance_id UUID NOT NULL REFERENCES public.whatsapp_instances(id) ON DELETE CASCADE,
    client_id UUID REFERENCES public.clients(id),
    process_id UUID REFERENCES public.processes(id),
    contract_id UUID REFERENCES public.contracts(id),
    document_id UUID REFERENCES public.documents(id),
    direction TEXT NOT NULL, -- 'inbound', 'outbound'
    from_number TEXT NOT NULL,
    to_number TEXT NOT NULL,
    content TEXT,
    message_type TEXT NOT NULL DEFAULT 'text', -- 'text', 'image', 'document', 'audio'
    external_id TEXT, -- ID from WhatsApp
    status TEXT NOT NULL DEFAULT 'sent', -- 'sent', 'delivered', 'read', 'failed'
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.whatsapp_instances TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.whatsapp_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.whatsapp_messages TO authenticated;
GRANT ALL ON public.whatsapp_instances TO service_role;
GRANT ALL ON public.whatsapp_templates TO service_role;
GRANT ALL ON public.whatsapp_messages TO service_role;

-- 5. ENABLE RLS
ALTER TABLE public.whatsapp_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;

-- 6. RLS POLICIES (Tenant Isolation)
CREATE POLICY "Tenant isolation whatsapp_instances" ON public.whatsapp_instances
FOR ALL TO authenticated
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Tenant isolation whatsapp_templates" ON public.whatsapp_templates
FOR ALL TO authenticated
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Tenant isolation whatsapp_messages" ON public.whatsapp_messages
FOR ALL TO authenticated
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
