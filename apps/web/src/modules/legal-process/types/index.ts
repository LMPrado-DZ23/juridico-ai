import { Database } from "@/integrations/supabase/types";

export type Process = Database['public']['Tables']['processes']['Row'] & {
  client?: { id: string, name: string } | null;
  responsible?: { id: string, full_name: string } | null;
  class?: { id: string, name: string } | null;
  subject?: { id: string, name: string } | null;
};

export type ProcessParty = Database['public']['Tables']['process_parties']['Row'];
export type ProcessEvent = Database['public']['Tables']['process_events']['Row'];
export type ProcessReminder = Database['public']['Tables']['process_reminders']['Row'] & {
  assigned_to_user?: { full_name: string } | null;
};

export type ProcessFee = Database['public']['Tables']['process_fees']['Row'];

export interface ProcessFilters {
  search?: string;
  status?: string;
  priority?: string;
  area?: string;
  responsible_id?: string;
  court?: string;
}

export interface ProcessFormData {
  title: string;
  process_number: string;
  client_id: string;
  court: string;
  court_branch: string;
  class_id?: string;
  subject_id?: string;
  status: string;
  priority: string;
  responsible_user_id?: string;
  area?: string;
  value?: number;
  description?: string;
}

