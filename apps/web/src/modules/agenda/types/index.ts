import { Database } from "@/integrations/supabase/types";

export type CalendarEvent = Database['public']['Tables']['calendar_events']['Row'] & {
  client?: { id: string, name: string } | null;
  process?: { id: string, title: string, process_number: string | null } | null;
  assigned_to_user?: { id: string, full_name: string } | null;
};

export type EventType = 'hearing' | 'meeting' | 'deadline' | 'task';

export interface AgendaFilters {
  start?: string;
  end?: string;
  type?: EventType;
  assigned_to?: string;
  client_id?: string;
  process_id?: string;
}

export interface AgendaEventFormData {
  title: string;
  description?: string;
  type: EventType;
  start_time: string;
  end_time: string;
  location?: string;
  client_id?: string;
  process_id?: string;
  assigned_to?: string;
}
