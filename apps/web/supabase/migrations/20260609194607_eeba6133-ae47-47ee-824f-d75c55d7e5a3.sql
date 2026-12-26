-- 1. EXTENSÃO DO SCHEMA PARA MULTI-ASSINATURA E ORDEM
ALTER TABLE public.core_signatures 
ADD COLUMN IF NOT EXISTS signing_order INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS signed_hash TEXT, -- Hash do conteúdo no momento da assinatura
ADD COLUMN IF NOT EXISTS certificate_payload JSONB; -- Metadados do certificado gerado

-- 2. FUNÇÃO DE GERAÇÃO DE EVIDÊNCIA IMUTÁVEL
CREATE OR REPLACE FUNCTION public.core_generate_signature_evidence()
RETURNS TRIGGER AS $$
BEGIN
    -- Impedir alteração de assinatura já realizada
    IF OLD.status = 'signed' THEN
        RAISE EXCEPTION 'Uma assinatura já realizada não pode ser alterada.';
    END IF;

    -- Ao assinar, capturar evidências técnicas
    IF NEW.status = 'signed' AND OLD.status = 'pending' THEN
        NEW.signed_at = now();
        -- O hash e metadados devem vir do serviço que valida a intenção, 
        -- mas aqui garantimos que não fiquem nulos
        IF NEW.signature_hash IS NULL THEN
            RAISE EXCEPTION 'Hash de assinatura é obrigatório para status signed.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_core_signatures_evidence ON public.core_signatures;
CREATE TRIGGER tr_core_signatures_evidence
    BEFORE UPDATE ON public.core_signatures
    FOR EACH ROW EXECUTE FUNCTION public.core_generate_signature_evidence();

-- 3. VIEW DE VERIFICAÇÃO PÚBLICA (QR CODE)
-- Esta view permite que terceiros validem a autenticidade sem expor dados sensíveis ou RLS de usuários
CREATE OR REPLACE VIEW public.core_public_signature_verify AS
SELECT 
    s.id as signature_id,
    s.signer_name,
    s.status,
    s.signed_at,
    s.signature_hash,
    v.name as document_name,
    v.checksum_sha256 as document_hash,
    c.name as company_name
FROM public.core_signatures s
JOIN public.core_documents_vault v ON s.document_id = v.id
JOIN public.companies c ON s.company_id = c.id
WHERE s.status = 'signed';

GRANT SELECT ON public.core_public_signature_verify TO anon, authenticated;

-- 4. ÍNDICE PARA VERIFICAÇÃO RÁPIDA DE HASH
CREATE INDEX IF NOT EXISTS idx_core_signatures_hash ON public.core_signatures(signature_hash);
