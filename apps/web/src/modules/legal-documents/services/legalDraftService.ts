import { apiRequest } from "@/services/api-client";
import {
  DraftListSchema,
  DraftMutationResultSchema,
  DraftTemplateListSchema,
  DraftVersionListSchema,
} from "../contracts/draft";
import type { LegalDraft, LegalDraftTemplate, LegalDraftVersion } from "../types";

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

  async createDraft(draft: {
    client_id?: string;
    process_id?: string;
    template_id?: string;
    title: string;
    category: string;
  }) {
    return apiRequest("/api/v1/minutas", {
      method: "POST",
      body: draft,
      schema: DraftMutationResultSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    }) as unknown as Promise<LegalDraft>;
  },

  async getVersions(id: string) {
    return apiRequest(`/api/v1/minutas/${id}/versoes`, {
      schema: DraftVersionListSchema,
    }) as unknown as Promise<LegalDraftVersion[]>;
  },

  async updateDraft(id: string, updates: { title?: string; content?: string; category?: string }) {
    return apiRequest(`/api/v1/minutas/${id}`, {
      method: "PATCH",
      body: updates,
      schema: DraftMutationResultSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    }) as unknown as Promise<LegalDraft>;
  },
};
