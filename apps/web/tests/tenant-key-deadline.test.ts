import { afterEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/services/api-client", () => ({
  apiRequest: mocks.request,
  ApiClientError: class extends Error {},
  SENSITIVE_REQUESTS_SUPPORTED: true,
}));
vi.mock("../src/modules/ai/tenant-key/config", () => ({ KEY_BACKEND_HOMOLOGADO: true }));
import { tenantKeyService } from "../src/modules/ai/tenant-key/service";

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});
describe("prazo das chaves de IA", () => {
  it("ignora rejeição tardia após o prazo sem repetir a requisição", async () => {
    vi.useFakeTimers();
    let rejectLate!: (reason: Error) => void;
    mocks.request.mockReturnValue(
      new Promise((_, reject) => {
        rejectLate = reject;
      }),
    );
    const result = tenantKeyService.challenge("user-a", "apagar", "openai", undefined, "company-a");
    const assertion = expect(result).rejects.toMatchObject({ kind: "falha" });
    await vi.advanceTimersByTimeAsync(15_000);
    await assertion;
    rejectLate(new Error("falha tardia"));
    await vi.runAllTimersAsync();
    expect(mocks.request).toHaveBeenCalledTimes(1);
    expect(mocks.request.mock.calls[0]?.[1].signal.aborted).toBe(true);
  });
  it("limita a consulta mesmo quando a sessão permanece pendente", async () => {
    vi.useFakeTimers();
    mocks.request.mockReturnValue(new Promise(() => {}));
    const result = tenantKeyService.overview("usuario-sintetico", undefined, "empresa-a");
    const assertion = expect(result).rejects.toMatchObject({ kind: "falha" });
    await vi.advanceTimersByTimeAsync(15_000);
    await assertion;
    expect(mocks.request.mock.calls[0]?.[1].signal.aborted).toBe(true);
  });
  it("cancela a mutação sem repetir o envio", async () => {
    mocks.request.mockReturnValue(new Promise(() => {}));
    const controller = new AbortController();
    const result = tenantKeyService.mutate(
      "usuario-sintetico",
      "empresa-sintetica",
      "123e4567-e89b-42d3-a456-426614174000",
      {
        acao: "apagar",
        provedor: "openai",
        desafio_id: "desafio",
        codigo_mfa: "123456",
      },
      controller.signal,
    );
    const assertion = expect(result).rejects.toMatchObject({ kind: "falha" });
    controller.abort();
    await assertion;
    expect(mocks.request).toHaveBeenCalledTimes(1);
  });
});
