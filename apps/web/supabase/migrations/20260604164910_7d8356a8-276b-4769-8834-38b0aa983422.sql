-- Workflow Stages Definition
CREATE TABLE public.workflow_stages (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    name TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,
    color TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Workflow Runs (Active instances of a workflow)
CREATE TABLE public.workflow_runs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id),
    process_id UUID REFERENCES public.processes(id) ON DELETE CASCADE,
    contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
    current_stage_id UUID REFERENCES public.workflow_stages(id),
    responsible_id UUID REFERENCES auth.users(id),
    status TEXT NOT NULL CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    due_date TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Checklists within Workflows
CREATE TABLE public.workflow_checklists (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    workflow_run_id UUID NOT NULL REFERENCES public.workflow_runs(id) ON DELETE CASCADE,
    stage_id UUID NOT NULL REFERENCES public.workflow_stages(id),
    title TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.workflow_checklist_items (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    checklist_id UUID NOT NULL REFERENCES public.workflow_checklists(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    completed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Workflow Approvals
CREATE TABLE public.workflow_approvals (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    workflow_run_id UUID NOT NULL REFERENCES public.workflow_runs(id) ON DELETE CASCADE,
    stage_id UUID NOT NULL REFERENCES public.workflow_stages(id),
    approver_id UUID NOT NULL REFERENCES auth.users(id),
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
    comments TEXT,
    decided_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Workflow Comments & Collaboration
CREATE TABLE public.workflow_comments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    workflow_run_id UUID NOT NULL REFERENCES public.workflow_runs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_stages TO authenticated;
GRANT ALL ON public.workflow_stages TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_runs TO authenticated;
GRANT ALL ON public.workflow_runs TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_checklists TO authenticated;
GRANT ALL ON public.workflow_checklists TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_checklist_items TO authenticated;
GRANT ALL ON public.workflow_checklist_items TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_approvals TO authenticated;
GRANT ALL ON public.workflow_approvals TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_comments TO authenticated;
GRANT ALL ON public.workflow_comments TO service_role;

-- RLS
ALTER TABLE public.workflow_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_comments ENABLE ROW LEVEL SECURITY;

-- Multi-tenant Policies
CREATE POLICY "Users can view company workflow stages" ON public.workflow_stages FOR SELECT 
    USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage company workflow runs" ON public.workflow_runs FOR ALL 
    USING (company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()));

CREATE POLICY "Users can manage workflow tasks" ON public.workflow_checklist_items FOR ALL 
    USING (checklist_id IN (SELECT id FROM public.workflow_checklists WHERE workflow_run_id IN (SELECT id FROM public.workflow_runs WHERE company_id IN (SELECT company_id FROM public.users WHERE id = auth.uid()))));

-- Triggers for updated_at
CREATE TRIGGER update_workflow_stages_updated_at BEFORE UPDATE ON public.workflow_stages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_workflow_runs_updated_at BEFORE UPDATE ON public.workflow_runs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed Default Stages
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Novo Caso', 1, '#3b82f6' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Triagem', 2, '#6366f1' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Análise', 3, '#8b5cf6' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Produção', 4, '#a855f7' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Revisão', 5, '#d946ef' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Protocolo', 6, '#ec4899' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Acompanhamento', 7, '#f43f5e' FROM public.companies;
INSERT INTO public.workflow_stages (company_id, name, order_index, color)
SELECT id, 'Encerrado', 8, '#10b981' FROM public.companies;
