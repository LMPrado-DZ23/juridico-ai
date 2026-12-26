-- 1. Tabelas de Apoio para Processos (Enterprise)
CREATE TABLE IF NOT EXISTS public.process_classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(company_id, name)
);

CREATE TABLE IF NOT EXISTS public.process_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(company_id, name)
);

-- 2. Honorários (Fees)
CREATE TABLE IF NOT EXISTS public.process_fees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    process_id UUID NOT NULL REFERENCES public.processes(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- 'pro_labore', 'sucumbencia', 'performance', 'monthly'
    amount DECIMAL(15, 2) NOT NULL,
    due_date DATE,
    status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'cancelled'
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 3. Campos adicionais na tabela de processos
ALTER TABLE public.processes ADD COLUMN IF NOT EXISTS class_id UUID REFERENCES public.process_classes(id) ON DELETE SET NULL;
ALTER TABLE public.processes ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.process_subjects(id) ON DELETE SET NULL;
ALTER TABLE public.processes ADD COLUMN IF NOT EXISTS value DECIMAL(15, 2);

-- 4. Função para Auditoria e Timeline Automática de Processos
CREATE OR REPLACE FUNCTION public.fn_log_process_event()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_action TEXT;
    v_title TEXT;
    v_company_id UUID;
BEGIN
    v_user_id := auth.uid();
    v_company_id := COALESCE(NEW.company_id, OLD.company_id);
    
    IF (TG_OP = 'INSERT') THEN
        v_action := 'create';
        v_title := 'Processo cadastrado';
    ELSIF (TG_OP = 'UPDATE') THEN
        v_action := 'edit';
        v_title := 'Processo atualizado';
        
        -- Log específico para mudança de status
        IF (NEW.status <> OLD.status) THEN
            INSERT INTO public.process_events (company_id, process_id, title, description, source)
            VALUES (v_company_id, NEW.id, 'Alteração de Status', 'Status alterado de ' || OLD.status || ' para ' || NEW.status, 'system');
        END IF;
    END IF;

    -- Auditoria
    INSERT INTO public.audit_logs (company_id, user_id, action, entity_name, entity_id, old_data, new_data)
    VALUES (v_company_id, v_user_id, v_action, 'processes', NEW.id, row_to_json(OLD), row_to_json(NEW));

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger para processos
DROP TRIGGER IF EXISTS tr_log_process_event ON public.processes;
CREATE TRIGGER tr_log_process_event
AFTER INSERT OR UPDATE ON public.processes
FOR EACH ROW EXECUTE FUNCTION public.fn_log_process_event();

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_classes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_subjects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_fees TO authenticated;

-- RLS
ALTER TABLE public.process_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_fees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation process_classes" ON public.process_classes FOR ALL TO authenticated USING (company_id = public.get_user_company_id());
CREATE POLICY "Tenant isolation process_subjects" ON public.process_subjects FOR ALL TO authenticated USING (company_id = public.get_user_company_id());
CREATE POLICY "Tenant isolation process_fees" ON public.process_fees FOR ALL TO authenticated USING (company_id = public.get_user_company_id());
