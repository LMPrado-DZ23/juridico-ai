-- 1. MOTOR DE AUDITORIA (Imutável)
CREATE TABLE public.core_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    action TEXT NOT NULL,
    old_data JSONB,
    new_data JSONB,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.core_audit_logs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.core_audit_logs TO authenticated;
GRANT ALL ON public.core_audit_logs TO service_role;

CREATE POLICY "Users can view company logs" ON public.core_audit_logs
    FOR SELECT USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 2. DZ23 VAULT (Cofre Jurídico e Documentos)
CREATE TABLE public.core_documents_vault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES public.users(id),
    name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT,
    file_size BIGINT,
    checksum_sha256 TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}',
    version INTEGER DEFAULT 1,
    parent_id UUID REFERENCES public.core_documents_vault(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.core_documents_vault ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.core_documents_vault TO authenticated;
GRANT ALL ON public.core_documents_vault TO service_role;

CREATE POLICY "Users can manage company vault" ON public.core_documents_vault
    FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 3. DZ23 SIGN ENGINE (Motor de Assinaturas)
CREATE TABLE public.core_signatures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    document_id UUID REFERENCES public.core_documents_vault(id) ON DELETE CASCADE,
    signer_name TEXT NOT NULL,
    signer_email TEXT NOT NULL,
    signer_cpf TEXT,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, signed, rejected, expired
    signature_hash TEXT,
    signed_at TIMESTAMP WITH TIME ZONE,
    ip_address TEXT,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.core_signatures ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.core_signatures TO authenticated;
GRANT ALL ON public.core_signatures TO service_role;

CREATE POLICY "Users can manage company signatures" ON public.core_signatures
    FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 4. MOTOR DE WORKFLOW
CREATE TABLE public.core_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.core_workflow_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID REFERENCES public.core_workflows(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    config JSONB DEFAULT '{}', -- defines roles, conditions, etc
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.core_workflow_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    workflow_id UUID REFERENCES public.core_workflows(id),
    current_step_id UUID REFERENCES public.core_workflow_steps(id),
    entity_type TEXT NOT NULL, -- process, contract, etc
    entity_id UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'active', -- active, completed, cancelled
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.core_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_workflow_runs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.core_workflows TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.core_workflow_steps TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.core_workflow_runs TO authenticated;
GRANT ALL ON public.core_workflows TO service_role;
GRANT ALL ON public.core_workflow_steps TO service_role;
GRANT ALL ON public.core_workflow_runs TO service_role;

CREATE POLICY "Users can access company workflows" ON public.core_workflows FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
CREATE POLICY "Users can access company runs" ON public.core_workflow_runs FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));
CREATE POLICY "Users can access steps" ON public.core_workflow_steps FOR ALL USING (workflow_id IN (SELECT id FROM public.core_workflows WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())));
