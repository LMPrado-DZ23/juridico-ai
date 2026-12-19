-- 1. ATUALIZAÇÃO DE STATUS DO SIGN ENGINE
ALTER TABLE public.core_signatures 
DROP CONSTRAINT IF EXISTS core_signatures_status_check;

ALTER TABLE public.core_signatures 
ADD CONSTRAINT core_signatures_status_check 
CHECK (status IN ('rascunho', 'em_revisao', 'aprovado', 'aguardando_assinatura', 'assinado', 'rejeitado', 'cancelado', 'arquivado', 'expirado'));

-- 2. TRILHA DE AUDITORIA DE STATUS (Imutável)
CREATE OR REPLACE FUNCTION public.handle_signature_status_audit()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO public.core_audit_logs (
            company_id,
            user_id,
            entity_type,
            entity_id,
            action,
            old_data,
            new_data
        ) VALUES (
            NEW.company_id,
            auth.uid(),
            'signature_workflow',
            NEW.id,
            'status_change',
            jsonb_build_object('status', OLD.status),
            jsonb_build_object('status', NEW.status)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_core_signatures_status_audit
    BEFORE UPDATE ON public.core_signatures
    FOR EACH ROW EXECUTE FUNCTION public.handle_signature_status_audit();

-- 3. MOTOR DE EXPIRAÇÃO AUTOMÁTICA (View para worker externo)
CREATE OR REPLACE VIEW public.core_expired_signatures_check AS
SELECT id, company_id, expires_at 
FROM public.core_signatures 
WHERE status = 'aguardando_assinatura' 
AND expires_at < now();

-- 4. ÍNDICES DE WORKFLOW
CREATE INDEX IF NOT EXISTS idx_signatures_workflow_status ON public.core_signatures(status);
CREATE INDEX IF NOT EXISTS idx_signatures_expiration ON public.core_signatures(expires_at) WHERE status = 'aguardando_assinatura';
