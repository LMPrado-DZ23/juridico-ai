-- 1. Hardening de Funções (Search Path e Segurança)
ALTER FUNCTION public.get_bi_financial_evolution(date, date) SET search_path = public;
ALTER FUNCTION public.get_bi_processes_distribution(text) SET search_path = public;
ALTER FUNCTION public.get_lawyer_workload_summary() SET search_path = public;
ALTER FUNCTION public.get_bi_productivity_stats(date, date) SET search_path = public;
ALTER FUNCTION public.get_bi_revenue_breakdown(text) SET search_path = public;
ALTER FUNCTION public.get_bi_executive_summary(date, date) SET search_path = public;
ALTER FUNCTION public.get_bi_client_growth(date, date) SET search_path = public;
ALTER FUNCTION public.get_sofia_system_prompt() SET search_path = public;
ALTER FUNCTION public.get_user_company_id() SET search_path = public;
ALTER FUNCTION public.fn_log_document_event() SET search_path = public;
ALTER FUNCTION public.fn_log_process_event() SET search_path = public;
ALTER FUNCTION public.fn_log_signature_audit() SET search_path = public;
ALTER FUNCTION public.fn_log_client_event() SET search_path = public;
ALTER FUNCTION public.fn_log_contract_event() SET search_path = public;
ALTER FUNCTION public.fn_seed_hearing_reminder() SET search_path = public;
ALTER FUNCTION public.fn_update_account_balance() SET search_path = public;

-- 2. Correção de RLS em Tabelas Sensíveis
-- Permissions
DROP POLICY IF EXISTS "Public permissions are viewable" ON public.permissions;
DROP POLICY IF EXISTS "Tenant staff view permissions" ON public.permissions;
CREATE POLICY "Tenant staff view permissions" ON public.permissions 
FOR SELECT TO authenticated 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()));

-- Data Rooms (Isolamento por office_id/client_id)
ALTER TABLE public.data_rooms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their data rooms" ON public.data_rooms;
CREATE POLICY "Data Room isolation" ON public.data_rooms 
FOR ALL TO authenticated 
USING (
    office_id IN (SELECT id FROM public.users WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())) 
    OR client_id IN (SELECT id FROM public.clients WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid()))
)
WITH CHECK (
    office_id IN (SELECT id FROM public.users WHERE company_id = (SELECT company_id FROM public.users WHERE id = auth.uid()))
);

-- Contract Signatures
ALTER TABLE public.contract_signatures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view company signatures" ON public.contract_signatures;
CREATE POLICY "Signature isolation" ON public.contract_signatures 
FOR SELECT TO authenticated 
USING (EXISTS (
    SELECT 1 FROM public.contracts c 
    WHERE c.id = contract_id AND c.company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
));

-- 3. Segurança de Views Sofia (Restrição por Tenant)
CREATE OR REPLACE VIEW public.sofia_audit_logs WITH (security_invoker = true) AS
SELECT 
    m.id as message_id,
    c.id as conversation_id,
    u.full_name as user_name,
    m.content as response,
    m.confidence_score,
    m.created_at,
    m.metadata->'sources' as sources_used
FROM public.ai_messages m
JOIN public.ai_conversations c ON m.conversation_id = c.id
JOIN public.users u ON c.user_id = u.id
WHERE m.role = 'assistant'
AND c.company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
ORDER BY m.created_at DESC;

-- 4. Hardening Financeiro (Garantir uso de get_user_company_id)
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
    DROP POLICY IF EXISTS "Tenant isolation financial_transactions" ON public.financial_transactions;
    CREATE POLICY "Tenant isolation financial_transactions" ON public.financial_transactions 
    FOR ALL TO authenticated 
    USING (company_id = public.get_user_company_id() AND deleted_at IS NULL)
    WITH CHECK (company_id = public.get_user_company_id());
END $$;

-- 5. WhatsApp Hardening
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
    DROP POLICY IF EXISTS "Tenant isolation whatsapp_messages" ON public.whatsapp_messages;
    CREATE POLICY "Tenant isolation whatsapp_messages" ON public.whatsapp_messages 
    FOR SELECT TO authenticated 
    USING (company_id = public.get_user_company_id());
END $$;