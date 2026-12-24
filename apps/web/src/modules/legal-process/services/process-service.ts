import { z } from "zod";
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
import { ApiClientError } from "@/services/api-client";

const logger = getLogger("ProcessService");

const EmptyResponseSchema = z.undefined();

function unavailableRelatedData(resource: string): never {
  throw new ApiClientError(
    "unavailable",
    `Dados de ${resource} aguardam contrato FastAPI tenant-scoped verificado. Nenhuma consulta legada foi executada.`,
  );
}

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
    return (await this.listProcessPage(filters)).items;
  },

  async listProcessPage(
    filters: ProcessFilters = {},
  ): Promise<{ items: Process[]; total: number | null }> {
    try {
      const params = new URLSearchParams();
      const entries: Array<[string, string | undefined]> = [
        ["q", filters.search],
        ["status", filters.status],
        ["priority", filters.priority],
        ["responsible_id", filters.responsible_id],
        ["court", filters.court],
        ["subject", filters.subject],
      ];
      entries.forEach(([key, value]) => {
        if (value?.trim()) params.set(key, value.trim());
      });

      const response = await apiRequest(`/api/v1/casos${params.toString() ? `?${params}` : ""}`, {
        method: "GET",
        schema: ProcessListResponseSchema,
      });
      const items = Array.isArray(response) ? response : response.items;
      const total = Array.isArray(response) ? null : (response.total ?? null);
      if (total !== null && total < items.length) {
        throw new Error("Total de processos incompatível com a resposta.");
      }
      return { items: items.map((item) => frontendProcess(item)) as unknown as Process[], total };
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
    void processId;
    return unavailableRelatedData("partes");
  },

  async getEvents(processId: string): Promise<ProcessEvent[]> {
    void processId;
    return unavailableRelatedData("movimentações");
  },

  async getReminders(processId: string): Promise<ProcessReminder[]> {
    void processId;
    return unavailableRelatedData("prazos");
  },

  async getFees(processId: string): Promise<ProcessFee[]> {
    void processId;
    return unavailableRelatedData("honorários");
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
