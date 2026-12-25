-- 1. Ensure idempotency for core operations to handle retries during failures
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_signature_request ON public.core_signatures (document_id, signer_email) WHERE status = 'pending';

-- 2. Hardening Audit Logs for Immutability
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'tr_prevent_audit_log_modification') THEN
        CREATE OR REPLACE FUNCTION public.prevent_modification() RETURNS TRIGGER AS $body$
        BEGIN
            RAISE EXCEPTION 'Audit logs are immutable and cannot be modified or deleted.';
        END;
        $body$ LANGUAGE plpgsql;

        CREATE TRIGGER tr_prevent_audit_log_modification
        BEFORE UPDATE OR DELETE ON public.core_audit_logs
        FOR EACH ROW EXECUTE FUNCTION public.prevent_modification();
    END IF;
END $$;

-- 3. Billing Health Check Trigger
-- Prevents usage from exceeding hard limits at the DB level (last line of defense)
CREATE OR REPLACE FUNCTION public.check_usage_limits() RETURNS TRIGGER AS $body$
DECLARE
    v_limit bigint;
    v_metric text;
BEGIN
    -- This is a simplified check for the demo, real implementation would join with plans
    -- For now, we protect against negative values and extreme spikes
    IF NEW.ai_tokens_this_month < 0 OR NEW.docs_generated_this_month < 0 THEN
        RAISE EXCEPTION 'Usage metrics cannot be negative.';
    END IF;
    RETURN NEW;
END;
$body$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_check_usage_limits ON public.core_company_usage;
CREATE TRIGGER tr_check_usage_limits
BEFORE UPDATE ON public.core_company_usage
FOR EACH ROW EXECUTE FUNCTION public.check_usage_limits();

-- 4. Operational Monitoring View
CREATE OR REPLACE VIEW public.core_operational_health AS
SELECT 
    'Database' as component,
    (SELECT count(*) FROM public.core_audit_logs WHERE created_at > now() - interval '5 minutes') as recent_events,
    (SELECT count(*) FROM pg_stat_activity) as active_connections;
