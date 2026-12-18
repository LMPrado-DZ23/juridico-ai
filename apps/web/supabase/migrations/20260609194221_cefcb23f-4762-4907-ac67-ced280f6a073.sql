-- 1. ÍNDICES DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_core_audit_logs_company_id ON public.core_audit_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_core_audit_logs_entity ON public.core_audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_core_documents_vault_company_id ON public.core_documents_vault(company_id);
CREATE INDEX IF NOT EXISTS idx_core_documents_vault_parent ON public.core_documents_vault(parent_id);
CREATE INDEX IF NOT EXISTS idx_core_signatures_company_id ON public.core_signatures(company_id);
CREATE INDEX IF NOT EXISTS idx_core_signatures_document ON public.core_signatures(document_id);
CREATE INDEX IF NOT EXISTS idx_core_workflows_company_id ON public.core_workflows(company_id);
CREATE INDEX IF NOT EXISTS idx_core_workflow_runs_company_id ON public.core_workflow_runs(company_id);
CREATE INDEX IF NOT EXISTS idx_core_workflow_runs_entity ON public.core_workflow_runs(entity_type, entity_id);

-- 2. TRIGGERS DE UPDATED_AT
CREATE OR REPLACE FUNCTION public.handle_core_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_core_documents_vault_updated_at ON public.core_documents_vault;
CREATE TRIGGER tr_core_documents_vault_updated_at
    BEFORE UPDATE ON public.core_documents_vault
    FOR EACH ROW EXECUTE FUNCTION public.handle_core_updated_at();

DROP TRIGGER IF EXISTS tr_core_workflow_runs_updated_at ON public.core_workflow_runs;
CREATE TRIGGER tr_core_workflow_runs_updated_at
    BEFORE UPDATE ON public.core_workflow_runs
    FOR EACH ROW EXECUTE FUNCTION public.handle_core_updated_at();

-- 3. REFINAMENTO DE RLS
REVOKE UPDATE, DELETE ON public.core_audit_logs FROM authenticated;

DROP POLICY IF EXISTS "Users can manage company vault" ON public.core_documents_vault;
CREATE POLICY "Users can manage company vault" ON public.core_documents_vault
    FOR ALL USING (
        company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
    )
    WITH CHECK (
        company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
    );

DROP POLICY IF EXISTS "Users can manage company signatures" ON public.core_signatures;
CREATE POLICY "Users can manage company signatures" ON public.core_signatures
    FOR ALL USING (
        company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
    )
    WITH CHECK (
        company_id = (SELECT company_id FROM public.users WHERE id = auth.uid())
    );
