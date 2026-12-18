-- Checklist Tables
CREATE TABLE public.checklist_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    office_id UUID REFERENCES auth.users(id),
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- 'client_onboarding', 'new_process', 'hearing', 'pleading', 'contract', 'closing'
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.checklist_items_template (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES public.checklist_templates(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    is_mandatory BOOLEAN DEFAULT false,
    default_role TEXT, -- 'lawyer', 'paralegal', 'admin'
    sequence_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES public.checklist_templates(id) ON DELETE SET NULL,
    office_id UUID REFERENCES auth.users(id),
    title TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'in_progress', 'completed'
    process_id UUID, -- Optional link to process
    contract_id UUID, -- Optional link to contract
    workflow_run_id UUID, -- Link to automation workflow
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE public.checklist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    checklist_id UUID REFERENCES public.checklists(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    is_mandatory BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'blocked'
    responsible_id UUID REFERENCES auth.users(id),
    completed_at TIMESTAMP WITH TIME ZONE,
    completed_by UUID REFERENCES auth.users(id),
    requires_approval BOOLEAN DEFAULT false,
    is_approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    sequence_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checklist_templates TO authenticated;
GRANT ALL ON public.checklist_templates TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checklist_items_template TO authenticated;
GRANT ALL ON public.checklist_items_template TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checklists TO authenticated;
GRANT ALL ON public.checklists TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checklist_items TO authenticated;
GRANT ALL ON public.checklist_items TO service_role;

-- RLS
ALTER TABLE public.checklist_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items_template ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage their checklist templates" ON public.checklist_templates
    FOR ALL USING (auth.uid() = office_id);

CREATE POLICY "Users can manage their checklist template items" ON public.checklist_items_template
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.checklist_templates WHERE id = checklist_items_template.template_id AND office_id = auth.uid()
    ));

CREATE POLICY "Users can manage their checklists" ON public.checklists
    FOR ALL USING (auth.uid() = office_id);

CREATE POLICY "Users can manage their checklist items" ON public.checklist_items
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.checklists WHERE id = checklist_items.checklist_id AND office_id = auth.uid()
    ));