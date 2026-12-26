-- 1. EXTENSÃO DE SCHEMA
ALTER TABLE public.core_pdf_generated 
ADD COLUMN IF NOT EXISTS evidence_certificate_path TEXT,
ADD COLUMN IF NOT EXISTS protocol_number TEXT DEFAULT 'DZ-' || upper(substring(gen_random_uuid()::text, 1, 8));

-- 2. FUNÇÃO DE AGREGAÇÃO DE EVIDÊNCIAS
CREATE OR REPLACE FUNCTION public.core_get_document_evidence_chain(p_vault_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_evidence JSONB;
BEGIN
    SELECT jsonb_build_object(
        'document', jsonb_build_object(
            'id', v.id,
            'name', v.name,
            'hash', v.checksum_sha256,
            'created_at', v.created_at
        ),
        'signatures', (
            SELECT jsonb_agg(jsonb_build_object(
                'signer', s.signer_name,
                'email', s.signer_email,
                'status', s.status,
                'signed_at', s.signed_at,
                'signature_hash', s.signature_hash,
                'ip', s.ip_address,
                'user_agent', s.user_agent
            ))
            FROM public.core_signatures s
            WHERE s.document_id = v.id
        ),
        'audit_trail', (
            SELECT jsonb_agg(jsonb_build_object(
                'action', a.action,
                'timestamp', a.created_at,
                'user_id', a.user_id
            ))
            FROM public.core_audit_logs a
            WHERE a.entity_id = v.id OR a.entity_id IN (SELECT id FROM public.core_signatures WHERE document_id = v.id)
        )
    ) INTO v_evidence
    FROM public.core_documents_vault v
    WHERE v.id = p_vault_id;

    RETURN v_evidence;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. REFINAMENTO DE RLS (PDF Generated)
DROP POLICY IF EXISTS "Users can view generated pdfs" ON public.core_pdf_generated;
CREATE POLICY "Users can manage company generated pdfs" ON public.core_pdf_generated
    FOR ALL USING (company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()));

-- 4. ÍNDICE DE PROTOCOLO
CREATE UNIQUE INDEX IF NOT EXISTS idx_core_pdf_generated_protocol ON public.core_pdf_generated(protocol_number);
