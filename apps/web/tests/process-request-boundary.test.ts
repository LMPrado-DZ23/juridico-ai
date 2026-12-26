import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth },
  legacySessionSignal: () => new AbortController().signal,
}));
import { createProcessService } from "../src/modules/legal-process/services/process-service";
const processService = createProcessService({ contractApproved: true });

const scope = { userId: "user-a", companyId: "company-a" };
const session = (id: string) => ({
  data: { session: { user: { id }, access_token: "synthetic-token" } },
  error: null,
});
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://auth.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
  auth.getSession.mockReset();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("fronteira autenticada de processos", () => {
  it("rejeita token de outro usuario antes do fetch", async () => {
    auth.getSession.mockResolvedValue(session("user-b"));
    await expect(processService.listProcessPage({}, scope)).rejects.toMatchObject({
      kind: "unauthorized",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("encaminha empresa esperada, identidade e cancelamento ao transporte", async () => {
    auth.getSession.mockResolvedValue(session("user-a"));
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ items: [], total: 0 }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    const controller = new AbortController();
    await processService.listProcessPage({}, { ...scope, signal: controller.signal });
    const options = vi.mocked(fetch).mock.calls[0]?.[1];
    expect(new Headers(options?.headers).get("X-Expected-Company-Id")).toBe("company-a");
    expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer synthetic-token");
    expect(options?.signal).toBeInstanceOf(AbortSignal);
    expect(options?.credentials).toBe("omit");
  });

  it("descarta resposta tardia mesmo se o transporte ignorar abort", async () => {
    auth.getSession.mockResolvedValue(session("user-a"));
    let deliver!: (response: Response) => void;
    const response = new Promise<Response>((resolve) => {
      deliver = resolve;
    });
    vi.mocked(fetch).mockReturnValue(response);
    const controller = new AbortController();
    const pending = processService.listProcessPage({}, { ...scope, signal: controller.signal });
    const rejected = expect(pending).rejects.toMatchObject({ kind: "aborted" });
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    controller.abort();
    deliver(
      new Response(JSON.stringify({ items: [], total: 0 }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    await rejected;
  });

  it("nao envia mutacao cancelada nem sem empresa", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      processService.archiveProcess("case-1", { ...scope, signal: controller.signal }),
    ).rejects.toMatchObject({ kind: "aborted" });
    await expect(
      processService.archiveProcess("case-1", { ...scope, companyId: "" }),
    ).rejects.toMatchObject({ kind: "unauthorized" });
    expect(auth.getSession).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
});
