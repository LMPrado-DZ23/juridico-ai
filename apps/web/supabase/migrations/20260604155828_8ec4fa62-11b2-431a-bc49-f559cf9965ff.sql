-- 1. Enhance Calendar Events
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'meeting'; -- 'hearing', 'meeting', 'deadline', 'task'
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL;
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL;
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'scheduled'; -- 'scheduled', 'completed', 'cancelled'

-- 2. Event Reminders
CREATE TABLE public.event_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.calendar_events(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
    reminder_type TEXT NOT NULL, -- 'email', 'system'
    reminder_time TIMESTAMPTZ NOT NULL,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Notification triggers for automatic reminders (conceptual for now)
-- We can add a function to seed a standard reminder for hearings
CREATE OR REPLACE FUNCTION public.fn_seed_hearing_reminder()
RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.type = 'hearing' AND NEW.start_time > now()) THEN
        -- Standard reminder: 24 hours before
        INSERT INTO public.event_reminders (company_id, event_id, reminder_type, reminder_time)
        VALUES (NEW.company_id, NEW.id, 'system', NEW.start_time - INTERVAL '24 hours');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER tr_seed_hearing_reminder
AFTER INSERT ON public.calendar_events
FOR EACH ROW EXECUTE FUNCTION public.fn_seed_hearing_reminder();

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_reminders TO authenticated;
GRANT ALL ON public.event_reminders TO service_role;

-- RLS
ALTER TABLE public.event_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation event_reminders" ON public.event_reminders 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- INDEXES
CREATE INDEX idx_calendar_events_start_time ON public.calendar_events(start_time);
CREATE INDEX idx_calendar_events_assigned_to ON public.calendar_events(assigned_to);
CREATE INDEX idx_event_reminders_reminder_time ON public.event_reminders(reminder_time);
