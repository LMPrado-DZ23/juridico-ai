import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => {
  class ClientError extends Error {
    constructor(
      readonly kind: string,
      message: string,
    ) {
      super(message);
    }
  }
  return { enabled: false, request: vi.fn(), ClientError };
});
vi.mock("@/services/api-client", () => ({
  apiRequest: state.request,
  ApiClientError: state.ClientError,
}));
vi.mock("@/services/logger", () => ({ getLogger: () => ({ error: vi.fn() }) }));
vi.mock("../src/modules/legal-process/types/deadline-filter", () => ({
  get PROCESS_DEADLINE_CONTRACT_ENABLED() {
    return state.enabled;
  },
}));
import { createProcessService } from "../src/modules/legal-process/services/process-service";
const processService = createProcessService({ contractApproved: true });
const scope = { userId: "user-a", companyId: "company-a" };
beforeEach(() => {
  state.enabled = false;
  state.request.mockReset();
  state.request.mockResolvedValue({ items: [], total: 0 });
});
describe("consulta de prazo confirmado", () => {
  it("serializa limites inclusivos como datas civis junto aos filtros existentes", async () => {
    state.enabled = true;
    await processService.listProcessPage(
      {
        search: "ação",
        priority: "high",
        deadline: { prazo_confirmado_de: "2026-12-01", prazo_confirmado_ate: "2026-12-31" },
      },
      scope,
    );
    const path = state.request.mock.calls[0]?.[0];
    if (typeof path !== "string") throw new Error("Consulta ausente.");
    const url = new URL(path, "https://example.test");
    expect(url.searchParams.get("prazo_confirmado_de")).toBe("2026-12-01");
    expect(url.searchParams.get("prazo_confirmado_ate")).toBe("2026-12-31");
    expect(url.searchParams.get("q")).toBe("ação");
    expect(url.searchParams.get("priority")).toBe("high");
  });
  it("bloqueia filtro com contrato desligado sem consultar API", async () => {
    await expect(
      processService.listProcessPage({ deadline: { prazo_confirmado_de: "2026-01-01" } }, scope),
    ).rejects.toMatchObject({ kind: "unavailable" });
    expect(state.request).not.toHaveBeenCalled();
  });
  it("rejeita intervalo inválido sem consultar API", async () => {
    state.enabled = true;
    await expect(
      processService.listProcessPage({ deadline: { prazo_confirmado_de: "2026-02-30" } }, scope),
    ).rejects.toMatchObject({ kind: "validation" });
    expect(state.request).not.toHaveBeenCalled();
  });
  it("não envia parâmetros de prazo quando não há filtro", async () => {
    await processService.listProcessPage({ status: "active" }, scope);
    expect(state.request.mock.calls[0]?.[0]).toBe("/api/v1/casos?status=active");
  });
  it.each(["prazo_confirmado_de", "prazo_confirmado_ate"] as const)(
    "serializa somente o limite %s",
    async (key) => {
      state.enabled = true;
      await processService.listProcessPage(
        {
          deadline: {
            [key]: "2026-12-01",
          } as import("@dz23/contracts").ProcessConfirmedDeadlineFilter,
        },
        scope,
      );
      const path = state.request.mock.calls[0]?.[0];
      expect(path).toBe("/api/v1/casos?" + key + "=2026-12-01");
    },
  );
});
