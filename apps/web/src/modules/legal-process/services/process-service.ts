import { z } from "zod";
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

const EmptyResponseSchema = z.undefined();

function nullableText(value: string | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  return value.trim() === "" ? null : value;
}

function apiValue(value: number | undefined): number | undefined {
  return value === undefined ? undefined : Math.round(value * 100);
}

function frontendProcess<T extends { value?: number | null }>(process: T): T {
  return {
    ...process,
    value:
      process.value === null || process.value === undefined ? process.value : process.value / 100,
  };
}

function casePayload(formData: ProcessFormData): Record<string, unknown> {
  return {
    title: formData.title,
    process_number: nullableText(formData.process_number),
    client_id: nullableText(formData.client_id),
    court: nullableText(formData.court),
    court_branch: nullableText(formData.court_branch),
    status: formData.status,
    priority: nullableText(formData.priority),
    responsible_user_id: nullableText(formData.responsible_user_id),
    class_id: nullableText(formData.class_id),
    subject_id: nullableText(formData.subject_id),
    area: nullableText(formData.area),
    value: apiValue(formData.value),
    description: nullableText(formData.description),
  };
}

function partialCasePayload(formData: Partial<ProcessFormData>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  const fields = [
    "title",
    "process_number",
    "client_id",
    "court",
    "court_branch",
    "status",
    "priority",
    "responsible_user_id",
    "class_id",
    "subject_id",
    "area",
    "value",
    "description",
  ] as const;
  for (const field of fields) {
    if (formData[field] !== undefined) {
      payload[field] =
        field === "value"
          ? apiValue(formData.value)
          : typeof formData[field] === "string"
            ? nullableText(formData[field] as string)
            : formData[field];
    }
  }
  return payload;
}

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
      return items.map((item) => frontendProcess(item)) as unknown as Process[];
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
    return data ? (frontendProcess(data) as unknown as Process) : null;
  },

  async createProcess(formData: ProcessFormData): Promise<Process> {
    const data = await apiRequest("/api/v1/casos", {
      method: "POST",
      body: casePayload(formData),
      schema: ProcessDetailSchema,
    });
    return frontendProcess(data) as unknown as Process;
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
    const data = await apiRequest(`/api/v1/casos/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: partialCasePayload(formData),
      schema: ProcessDetailSchema,
    });
    return frontendProcess(data) as unknown as Process;
  },

  async archiveProcess(id: string): Promise<void> {
    await apiRequest(`/api/v1/casos/${encodeURIComponent(id)}/arquivar`, {
      method: "POST",
      schema: EmptyResponseSchema,
    });
  },

  async reactivateProcess(id: string): Promise<Process> {
    const data = await apiRequest(`/api/v1/casos/${encodeURIComponent(id)}/reativar`, {
      method: "POST",
      schema: ProcessDetailSchema,
    });
    return frontendProcess(data) as unknown as Process;
  },
};
