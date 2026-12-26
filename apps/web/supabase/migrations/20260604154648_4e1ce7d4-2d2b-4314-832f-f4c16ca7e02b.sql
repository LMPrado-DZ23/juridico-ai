-- 1. Process Parties (Partes do Processo)
CREATE TABLE public.process_parties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    process_id UUID NOT NULL REFERENCES public.processes(id) ON DELETE CASCADE,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL, -- Link to CRM if it is our client
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'plaintiff' (Autor), 'defendant' (Réu), 'third_party' (Terceiro)
    tax_id TEXT, -- CPF/CNPJ
    role TEXT, -- 'client', 'opposing_party', 'witness', etc.
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Process Events (Movimentações Processuais)
CREATE TABLE public.process_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    process_id UUID NOT NULL REFERENCES public.processes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    event_date TIMESTAMPTZ NOT NULL DEFAULT now(),
    source TEXT DEFAULT 'manual', -- 'manual' or 'automatic' (crawlers)
    external_id TEXT, -- For court system syncing
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Process Reminders (Prazos)
CREATE TABLE public.process_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    process_id UUID NOT NULL REFERENCES public.processes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    due_date TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'missed'
    priority TEXT DEFAULT 'medium',
    assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 4. Update Processes table
ALTER TABLE public.processes ADD COLUMN priority TEXT DEFAULT 'medium';
ALTER TABLE public.processes ADD COLUMN responsible_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL;
ALTER TABLE public.processes ADD COLUMN area TEXT; -- 'civil', 'trabalhista', 'tributario', etc.
ALTER TABLE public.processes ADD COLUMN court_branch TEXT; -- 'Vara Cível', etc.

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_parties TO authenticated;
GRANT ALL ON public.process_parties TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_events TO authenticated;
GRANT ALL ON public.process_events TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_reminders TO authenticated;
GRANT ALL ON public.process_reminders TO service_role;

-- RLS
ALTER TABLE public.process_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.process_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation process_parties" ON public.process_parties 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation process_events" ON public.process_events 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation process_reminders" ON public.process_reminders 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- TRIGGER
CREATE TRIGGER update_process_reminders_updated_at BEFORE UPDATE ON public.process_reminders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- INDEXES
CREATE INDEX idx_process_parties_process_id ON public.process_parties(process_id);
CREATE INDEX idx_process_events_process_id ON public.process_events(process_id);
CREATE INDEX idx_process_reminders_process_id ON public.process_reminders(process_id);
CREATE INDEX idx_process_reminders_due_date ON public.process_reminders(due_date);
