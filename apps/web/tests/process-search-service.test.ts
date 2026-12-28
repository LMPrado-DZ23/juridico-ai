import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/services/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api-client")>()),
  apiRequest: state.request,
}));
import { createProcessService } from "../src/modules/legal-process/services/process-service";

const scope = { userId: "user-a", companyId: "company-a" };
const service = createProcessService({ contractApproved: true });
beforeEach(() => {
  state.request.mockReset().mockResolvedValue({ items: [], total: 0 });
});

describe("busca de processos", () => {
  it("envia o termo no corpo com o contexto de empresa e sem operação de escrita", async () => {
    await service.searchProcesses("  Caso sintético  ", scope);
    expect(state.request).toHaveBeenCalledWith(
      "/api/v1/casos/busca",
      expect.objectContaining({
        method: "POST",
        body: { term: "Caso sintético", limit: 8 },
        sensitive: true,
        expectedUserId: scope.userId,
        headers: expect.objectContaining({ "X-Expected-Company-Id": scope.companyId }),
      }),
    );
    expect(sessionStorage.length).toBe(0);
  });

  it("rejeita termos inválidos sem fazer requisição", async () => {
    await expect(service.searchProcesses("ab", scope)).rejects.toMatchObject({
      kind: "validation",
    });
    await expect(service.searchProcesses("x".repeat(121), scope)).rejects.toMatchObject({
      kind: "validation",
    });
    expect(state.request).not.toHaveBeenCalled();
  });

  it("rejeita uma resposta com total incompatível", async () => {
    await service.searchProcesses("Caso", scope);
    const schema = state.request.mock.calls[0]?.[1]?.schema;
    expect(
      schema.safeParse({
        items: [
          { id: "550e8400-e29b-41d4-a716-446655440000", title: "Caso", process_number: null },
        ],
        total: 0,
      }).success,
    ).toBe(false);
  });
});
