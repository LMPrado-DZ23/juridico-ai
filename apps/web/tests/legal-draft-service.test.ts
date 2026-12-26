import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));

vi.mock("@/services/api-client", () => ({ apiRequest: apiRequestMock }));

import { legalDraftService } from "@/modules/legal-documents/services/legalDraftService";
import {
  DraftListSchema,
  DraftMutationResultSchema,
  DraftTemplateListSchema,
  DraftVersionListSchema,
} from "@/modules/legal-documents/contracts/draft";

describe("legalDraftService", () => {
  beforeEach(() => {
    apiRequestMock.mockReset();
    apiRequestMock.mockResolvedValue([]);
  });

  it("consulta modelos, minutas e versões pelo cliente comum com schemas", async () => {
    await legalDraftService.getTemplates();
    await legalDraftService.getDrafts();
    await legalDraftService.getVersions("draft-synthetic");

    expect(apiRequestMock.mock.calls).toEqual([
      ["/api/v1/minutas/modelos", { schema: DraftTemplateListSchema }],
      ["/api/v1/minutas", { schema: DraftListSchema }],
      ["/api/v1/minutas/draft-synthetic/versoes", { schema: DraftVersionListSchema }],
    ]);
  });

  it("envia criação e edição idempotentes com resposta contratualizada", async () => {
    await legalDraftService.createDraft({ title: "Minuta sintética", category: "contrato" });
    await legalDraftService.updateDraft("draft-synthetic", { title: "Versão revisada" });

    const [create, update] = apiRequestMock.mock.calls;
    expect(create?.[0]).toBe("/api/v1/minutas");
    expect(create?.[1]).toMatchObject({
      method: "POST",
      body: { title: "Minuta sintética", category: "contrato" },
      schema: DraftMutationResultSchema,
    });
    expect(create?.[1].headers["Idempotency-Key"]).toEqual(expect.any(String));

    expect(update?.[0]).toBe("/api/v1/minutas/draft-synthetic");
    expect(update?.[1]).toMatchObject({
      method: "PATCH",
      body: { title: "Versão revisada" },
      schema: DraftMutationResultSchema,
    });
    expect(update?.[1].headers["Idempotency-Key"]).toEqual(expect.any(String));
    expect(create?.[1].headers["Idempotency-Key"]).not.toBe(update?.[1].headers["Idempotency-Key"]);
  });
});
