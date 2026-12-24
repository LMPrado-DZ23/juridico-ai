import { apiRequest } from "@/services/api-client";
import {
  DraftListSchema,
  DraftMutationResultSchema,
  DraftTemplateListSchema,
  DraftVersionListSchema,
} from "../contracts/draft";
import type { LegalDraft, LegalDraftTemplate, LegalDraftVersion } from "../types";

export type CreateDraftInput = {
  client_id?: string;
  process_id?: string;
  template_id?: string;
  title: string;
  category: string;
};

export type UpdateDraftInput = { title?: string; content?: string; category?: string };

// Prepare once per logical operation; retry the same object after a transport failure.
export function prepareCreateDraft(input: CreateDraftInput) {
  return Object.freeze({ key: crypto.randomUUID(), input: Object.freeze({ ...input }) });
}

export function prepareUpdateDraft(id: string, input: UpdateDraftInput) {
  return Object.freeze({ key: crypto.randomUUID(), id, input: Object.freeze({ ...input }) });
}

export const legalDraftService = {
  async getTemplates() {
    return apiRequest("/api/v1/minutas/modelos", {
      schema: DraftTemplateListSchema,
    }) as unknown as Promise<LegalDraftTemplate[]>;
  },

  async getDrafts() {
    return apiRequest("/api/v1/minutas", { schema: DraftListSchema }) as unknown as Promise<
      LegalDraft[]
    >;
  },

  async createDraft(operation: ReturnType<typeof prepareCreateDraft>) {
    return apiRequest("/api/v1/minutas", {
      method: "POST",
      body: operation.input,
      schema: DraftMutationResultSchema,
      headers: { "Idempotency-Key": operation.key },
    }) as unknown as Promise<LegalDraft>;
  },

  async getVersions(id: string) {
    return apiRequest(`/api/v1/minutas/${id}/versoes`, {
      schema: DraftVersionListSchema,
    }) as unknown as Promise<LegalDraftVersion[]>;
  },

  async updateDraft(operation: ReturnType<typeof prepareUpdateDraft>) {
    return apiRequest(`/api/v1/minutas/${encodeURIComponent(operation.id)}`, {
      method: "PATCH",
      body: operation.input,
      schema: DraftMutationResultSchema,
      headers: { "Idempotency-Key": operation.key },
    }) as unknown as Promise<LegalDraft>;
  },
};
