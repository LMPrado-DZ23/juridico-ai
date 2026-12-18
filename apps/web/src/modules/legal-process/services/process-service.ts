import { supabase } from "@/integrations/supabase/client";
import { Process, ProcessParty, ProcessEvent, ProcessReminder, ProcessFilters, ProcessFormData, ProcessFee } from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("ProcessService");

export const processService = {
  async listProcesses(filters: ProcessFilters = {}): Promise<Process[]> {
    try {
      let query = supabase
        .from('processes')
        .select(`
          *,
          client:clients(id, name),
          responsible:users(id, full_name),
          class:process_classes(id, name),
          subject:process_subjects(id, name)
        `)
        .is('deleted_at', null);

      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,process_number.ilike.%${filters.search}%`);
      }

      if (filters.status) query = query.eq('status', filters.status);
      if (filters.priority) query = query.eq('priority', filters.priority);
      if (filters.responsible_id) query = query.eq('responsible_user_id', filters.responsible_id);
      if (filters.court) query = query.ilike('court', `%${filters.court}%`);

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data as unknown as Process[];
    } catch (err) {
      logger.error("Error listing processes", { error: err, filters });
      throw err;
    }
  },

  async getProcess(id: string): Promise<Process | null> {
    const { data, error } = await supabase
      .from('processes')
      .select(`
        *,
        client:clients(id, name),
        responsible:users(id, full_name),
        class:process_classes(id, name),
        subject:process_subjects(id, name)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as unknown as Process;
  },

  async createProcess(formData: ProcessFormData): Promise<Process> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (!profile) throw new Error("Company profile not found");

    const { data, error } = await supabase
      .from('processes')
      .insert({
        ...formData,
        company_id: profile.company_id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as unknown as Process;
  },

  async getParties(processId: string): Promise<ProcessParty[]> {
    const { data, error } = await supabase
      .from('process_parties')
      .select('*')
      .eq('process_id', processId);
    
    if (error) throw error;
    return data;
  },

  async getEvents(processId: string): Promise<ProcessEvent[]> {
    const { data, error } = await supabase
      .from('process_events')
      .select('*')
      .eq('process_id', processId)
      .order('event_date', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getReminders(processId: string): Promise<ProcessReminder[]> {
    const { data, error } = await supabase
      .from('process_reminders')
      .select(`
        *,
        assigned_to_user:users(full_name)
      `)
      .eq('process_id', processId)
      .is('deleted_at', null)
      .order('due_date', { ascending: true });
    
    if (error) throw error;
    return data as unknown as ProcessReminder[];
  },

  async getFees(processId: string): Promise<ProcessFee[]> {
    const { data, error } = await supabase
      .from('process_fees')
      .select('*')
      .eq('process_id', processId)
      .is('deleted_at', null);
    
    if (error) throw error;
    return data;
  },

  async updateProcess(id: string, formData: Partial<ProcessFormData>): Promise<Process> {
    const { data, error } = await supabase
      .from('processes')
      .update(formData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as unknown as Process;
  },

  async archiveProcess(id: string): Promise<void> {
    const { error } = await supabase
      .from('processes')
      .update({ status: 'archived', deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;
  },

  async reactivateProcess(id: string): Promise<void> {
    const { error } = await supabase
      .from('processes')
      .update({ status: 'active', deleted_at: null })
      .eq('id', id);

    if (error) throw error;
  }
};

