-- 1. Tabela de Solicitações de Assinatura
CREATE TABLE public.contract_signatures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
    provider TEXT NOT NULL, -- 'clicksign', 'zapsign', 'docusign'
    external_id TEXT, -- ID do documento no provedor
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'viewed', 'signed', 'rejected', 'expired'
    signer_email TEXT NOT NULL,
    signer_name TEXT,
    signing_url TEXT,
    signed_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 2. Trilha de Auditoria / Eventos de Assinatura (Webhooks)
CREATE TABLE public.signature_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    signature_id UUID NOT NULL REFERENCES public.contract_signatures(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- 'document_created', 'document_viewed', 'document_signed', 'document_rejected'
    description TEXT,
    raw_payload JSONB,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Trigger para log de auditoria automática
CREATE OR REPLACE FUNCTION public.fn_log_signature_audit()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_company_id UUID;
BEGIN
    v_user_id := auth.uid();
    v_company_id := COALESCE(NEW.company_id, OLD.company_id);
    
    INSERT INTO public.audit_logs (company_id, user_id, action, entity_name, entity_id, old_data, new_data)
    VALUES (v_company_id, v_user_id, COALESCE(TG_OP, 'WEBHOOK'), 'contract_signatures', COALESCE(NEW.id, OLD.id), row_to_json(OLD), row_to_json(NEW));

    -- Atualizar status do contrato se assinado
    IF (NEW.status = 'signed' AND (OLD.status IS NULL OR OLD.status <> 'signed')) THEN
        UPDATE public.contracts SET status = 'signed', signed_at = NEW.signed_at WHERE id = NEW.contract_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER tr_log_signature_audit
AFTER INSERT OR UPDATE ON public.contract_signatures
FOR EACH ROW EXECUTE FUNCTION public.fn_log_signature_audit();

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_signatures TO authenticated;
GRANT ALL ON public.contract_signatures TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.signature_events TO authenticated;
GRANT ALL ON public.signature_events TO service_role;

-- RLS
ALTER TABLE public.contract_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signature_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation contract_signatures" ON public.contract_signatures 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation signature_events" ON public.signature_events 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- UPDATED_AT TRIGGER
CREATE TRIGGER update_contract_signatures_updated_at BEFORE UPDATE ON public.contract_signatures FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- INDEXES
CREATE INDEX idx_signatures_contract_id ON public.contract_signatures(contract_id);
CREATE INDEX idx_signatures_status ON public.contract_signatures(status);
CREATE INDEX idx_signature_events_signature_id ON public.signature_events(signature_id);
