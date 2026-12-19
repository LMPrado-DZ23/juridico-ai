import { supabase } from "@/integrations/supabase/client";
import { CalendarEvent, AgendaFilters, AgendaEventFormData } from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("AgendaService");

export const agendaService = {
  async listEvents(filters: AgendaFilters = {}): Promise<CalendarEvent[]> {
    try {
      let query = supabase
        .from("calendar_events")
        .select(
          `
          *,
          client:clients(id, name),
          process:processes(id, title, process_number),
          assigned_to_user:users(id, full_name)
        `,
        )
        .is("deleted_at", null);

      if (filters.start) query = query.gte("start_time", filters.start);
      if (filters.end) query = query.lte("end_time", filters.end);
      if (filters.type) query = query.eq("type", filters.type);
      if (filters.assigned_to) query = query.eq("assigned_to", filters.assigned_to);

      const { data, error } = await query.order("start_time", { ascending: true });

      if (error) throw error;
      return data as unknown as CalendarEvent[];
    } catch (err) {
      logger.error("Error listing agenda events", { error: err, filters });
      throw err;
    }
  },

  async createEvent(formData: AgendaEventFormData): Promise<CalendarEvent> {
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
      .from("calendar_events")
      .insert({
        ...formData,
        company_id: profile.company_id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as unknown as CalendarEvent;
  },

  async updateEvent(id: string, formData: Partial<AgendaEventFormData>): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from("calendar_events")
      .update(formData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as unknown as CalendarEvent;
  },

  async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase
      .from("calendar_events")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
  },
};
