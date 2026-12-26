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
