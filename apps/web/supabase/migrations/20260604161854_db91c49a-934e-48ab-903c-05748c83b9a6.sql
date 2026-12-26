-- Log de auditoria para criação da biblioteca
INSERT INTO public.audit_logs (company_id, action, entity_name, entity_id, new_data)
SELECT id, 'create', 'knowledge_base', id, '{"module": "Biblioteca Jurídica", "status": "Ready for AI"}'::jsonb
FROM public.companies;
