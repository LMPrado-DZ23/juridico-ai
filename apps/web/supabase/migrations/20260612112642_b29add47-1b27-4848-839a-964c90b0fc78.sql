-- Fix grants for core tables
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO authenticated;
GRANT ALL ON public.users TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.processes TO authenticated;
GRANT ALL ON public.processes TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.contracts TO authenticated;
GRANT ALL ON public.contracts TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.financial_transactions TO authenticated;
GRANT ALL ON public.financial_transactions TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT ALL ON public.companies TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.roles TO authenticated;
GRANT ALL ON public.roles TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.permissions TO authenticated;
GRANT ALL ON public.permissions TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_classes TO authenticated;
GRANT ALL ON public.process_classes TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_subjects TO authenticated;
GRANT ALL ON public.process_subjects TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_events TO authenticated;
GRANT ALL ON public.process_events TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_parties TO authenticated;
GRANT ALL ON public.process_parties TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_reminders TO authenticated;
GRANT ALL ON public.process_reminders TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_fees TO authenticated;
GRANT ALL ON public.process_fees TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents TO authenticated;
GRANT ALL ON public.documents TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
