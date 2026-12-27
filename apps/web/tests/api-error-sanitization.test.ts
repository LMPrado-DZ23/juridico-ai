import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const auth = vi.hoisted(() => ({
  controller: new AbortController(),
  getSession: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: auth.getSession } },
  legacySessionSignal: () => auth.controller.signal,
}));
import { apiRequest } from "@/services/api-client";
import { createProcessService } from "@/modules/legal-process/services/process-service";

beforeEach(() => {
  auth.controller = new AbortController();
  auth.getSession.mockReset().mockResolvedValue({
    data: { session: { user: { id: "user-a" }, access_token: "synthetic" } },
    error: null,
  });
  vi.stubEnv("VITE_SUPABASE_URL", "https://auth.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("erros do cliente HTTP", () => {
  it("envia a busca sensível no corpo e classifica HTTP 400 sem ler o erro", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: "omitido" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetcher);
    const service = createProcessService({ contractApproved: true });
    await expect(
      service.searchProcesses("Caso sintético", {
        userId: "user-a",
        companyId: "company-a",
      }),
    ).rejects.toMatchObject({ kind: "validation", status: 400 });
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/v1\/casos\/busca$/);
    expect(url).not.toContain("sint");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ term: "Caso sintético", limit: 8 });
    expect(new Headers(init.headers).get("X-Expected-Company-Id")).toBe("company-a");
    expect(init.cache).toBe("no-store");
  });
  it("não lê nem propaga o corpo de erro do servidor", async () => {
    const json = vi.fn().mockResolvedValue({ detail: "segredo-sintetico" });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        headers: new Headers(),
        json,
      }),
    );
    const error = await apiRequest("/api/v1/teste", { schema: z.unknown() }).catch(
      (e: unknown) => e,
    );
    expect(error).toMatchObject({ kind: "validation", status: 422 });
    expect(String(error)).not.toContain("segredo-sintetico");
    expect((error as Error & { cause?: unknown }).cause).toBeUndefined();
    expect(json).not.toHaveBeenCalled();
  });

  it("classifica 413 no transporte sensível", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 413,
        headers: new Headers(),
      }),
    );
    await expect(
      apiRequest("/api/v1/teste", {
        sensitive: true,
        expectedUserId: "user-a",
        schema: z.unknown(),
      }),
    ).rejects.toMatchObject({ kind: "payload_too_large", status: 413 });
  });

  it("preserva falha de infraestrutura de sessão sem invalidar a identidade", async () => {
    auth.getSession.mockResolvedValue({
      data: { session: null },
      error: { name: "AuthRetryableFetchError", status: 503 },
    });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      apiRequest("/api/v1/teste", {
        schema: z.unknown(),
        expectedUserId: "user-a",
      }),
    ).rejects.toMatchObject({ kind: "offline" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
