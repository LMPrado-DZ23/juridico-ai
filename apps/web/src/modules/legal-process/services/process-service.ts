import { supabase } from "@/integrations/supabase/client";
import {
  Process,
  ProcessParty,
  ProcessEvent,
  ProcessReminder,
  ProcessFilters,
  ProcessFormData,
  ProcessFee,
  ProcessListResponseSchema,
  ProcessDetailSchema,
} from "../types";
import { getLogger } from "@/services/logger";
import { apiRequest } from "@/services/api-client";

const logger = getLogger("ProcessService");

export const processService = {
  async listProcesses(filters: ProcessFilters = {}): Promise<Process[]> {
    try {
      const params = new URLSearchParams();
      const entries: Array<[string, string | undefined]> = [
        ["q", filters.search],
        ["status", filters.status],
        ["priority", filters.priority],
        ["responsible_id", filters.responsible_id],
        ["court", filters.court],
        ["subject", filters.subject],
        ["prazo", filters.prazo],
      ];
      entries.forEach(([key, value]) => {
        if (value?.trim()) params.set(key, value.trim());
      });

      const response = await apiRequest(`/api/v1/casos${params.toString() ? `?${params}` : ""}`, {
        method: "GET",
        schema: ProcessListResponseSchema,
      });
      const items = Array.isArray(response) ? response : response.items;
      return items as unknown as Process[];
    } catch (err) {
      logger.error("Error listing processes", { error: err, filters });
      throw err;
    }
  },

  async getProcess(id: string): Promise<Process | null> {
    const data = await apiRequest(`/api/v1/casos/${encodeURIComponent(id)}`, {
      method: "GET",
      schema: ProcessDetailSchema.nullable(),
    });
    return data as unknown as Process | null;
  },

  async createProcess(formData: ProcessFormData): Promise<Process> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", user.id)
      .single();
    if (!profile) throw new Error("Company profile not found");

    const { data, error } = await supabase
      .from("processes")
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
      .from("process_parties")
      .select("*")
      .eq("process_id", processId);

    if (error) throw error;
    return data;
  },

  async getEvents(processId: string): Promise<ProcessEvent[]> {
    const { data, error } = await supabase
      .from("process_events")
      .select("*")
      .eq("process_id", processId)
      .order("event_date", { ascending: false });

    if (error) throw error;
    return data;
  },

  async getReminders(processId: string): Promise<ProcessReminder[]> {
    const { data, error } = await supabase
      .from("process_reminders")
      .select(
        `
        *,
        assigned_to_user:users(full_name)
      `,
      )
      .eq("process_id", processId)
      .is("deleted_at", null)
      .order("due_date", { ascending: true });

    if (error) throw error;
    return data as unknown as ProcessReminder[];
  },

  async getFees(processId: string): Promise<ProcessFee[]> {
    const { data, error } = await supabase
      .from("process_fees")
      .select("*")
      .eq("process_id", processId)
      .is("deleted_at", null);

    if (error) throw error;
    return data;
  },

  async updateProcess(id: string, formData: Partial<ProcessFormData>): Promise<Process> {
    const { data, error } = await supabase
      .from("processes")
      .update(formData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as unknown as Process;
  },

  async archiveProcess(id: string): Promise<void> {
    const { error } = await supabase
      .from("processes")
      .update({ status: "archived", deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
  },

  async reactivateProcess(id: string): Promise<void> {
    const { error } = await supabase
      .from("processes")
      .update({ status: "active", deleted_at: null })
      .eq("id", id);

    if (error) throw error;
  },
};
