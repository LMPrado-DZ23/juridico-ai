-- 1. CREATE SIGNATURE PROVIDERS CONFIGURATION
CREATE TABLE public.signature_providers (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    provider_name TEXT NOT NULL, -- 'zapsign', 'clicksign'
    api_key TEXT, -- Encrypted or stored as secret
    is_active BOOLEAN DEFAULT false,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. ENHANCE CONTRACTS/DOCUMENTS FOR SIGNATURES
CREATE TABLE public.document_signatures (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    contract_id UUID REFERENCES public.contracts(id),
    document_id UUID REFERENCES public.documents(id),
    external_id TEXT, -- ID from the provider (ZapSign/ClickSign)
    provider_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, signed, rejected, canceled
    hash TEXT, -- Integrity hash
    certificate_url TEXT, -- URL for the final certificate
    evidence_data JSONB DEFAULT '{}'::jsonb,
    signed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. CREATE SIGNATURE LOGS
CREATE TABLE public.signature_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    signature_id UUID NOT NULL REFERENCES public.document_signatures(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- 'sent', 'viewed', 'signed', 'error'
    payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. GRANTS
GRANT SELECT, INSERT, UPDATE ON public.signature_providers TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.document_signatures TO authenticated;
GRANT SELECT ON public.signature_logs TO authenticated;
GRANT ALL ON public.signature_providers TO service_role;
GRANT ALL ON public.document_signatures TO service_role;
GRANT ALL ON public.signature_logs TO service_role;

-- 5. ENABLE RLS
ALTER TABLE public.signature_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signature_logs ENABLE ROW LEVEL SECURITY;

-- 6. RLS POLICIES (Tenant Isolation)
CREATE POLICY "Tenant isolation signature_providers" ON public.signature_providers
FOR ALL TO authenticated
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Tenant isolation document_signatures" ON public.document_signatures
FOR ALL TO authenticated
USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Tenant isolation signature_logs" ON public.signature_logs
FOR SELECT TO authenticated
USING (
    signature_id IN (
        SELECT id FROM public.document_signatures 
        WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
    )
);
