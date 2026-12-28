import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession } },
  legacySessionSignal: () => new AbortController().signal,
}));
import {
  apiRequest,
  SENSITIVE_REQUESTS_SUPPORTED,
  type ApiRequestOptions,
} from "@/services/api-client";

const secret = "synthetic-secret-never-retain";
const options = { sensitive: true as const, expectedUserId: "user-a", schema: z.string() };
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://synthetic.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "synthetic");
  getSession.mockResolvedValue({
    data: { session: { user: { id: "user-a" }, access_token: "synthetic-token" } },
    error: null,
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  getSession.mockReset();
});
async function capturedError(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error as Error & { cause?: unknown };
  }
  throw new Error("A solicitação deveria falhar");
}
function assertRedacted(error: Error & { cause?: unknown }) {
  expect(String(error)).not.toContain(secret);
  expect(JSON.stringify(error)).not.toContain(secret);
  expect(error.cause).toBeUndefined();
}
describe("transporte sensível RQ48", () => {
  it("força no-store, redirect error e cookies omitidos", async () => {
    expect(SENSITIVE_REQUESTS_SUPPORTED).toBe(true);
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify("ok"), { headers: { "content-type": "application/json" } }),
      );
    vi.stubGlobal("fetch", fetcher);
    await expect(
      apiRequest("/api/seguro", {
        ...options,
        body: { chave: secret },
        cache: "force-cache",
        redirect: "follow",
        credentials: "include",
      }),
    ).resolves.toBe("ok");
    const init = fetcher.mock.calls[0]?.[1] as RequestInit;
    expect(init.cache).toBe("no-store");
    expect(init.redirect).toBe("error");
    expect(init.credentials).toBe("omit");
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer synthetic-token");
  });
  it("não lê corpo de erro que ecoa segredo e não o retém", async () => {
    const response = new Response(JSON.stringify({ detail: secret }), {
      status: 422,
      headers: { "content-type": "application/json", "Retry-After": secret },
    });
    const json = vi.spyOn(response, "json");
    const text = vi.spyOn(response, "text");
    const log = vi.spyOn(console, "log");
    const warn = vi.spyOn(console, "warn");
    const errorLog = vi.spyOn(console, "error");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    const error = await capturedError(
      apiRequest("/api/seguro", { ...options, body: { chave: secret } }),
    );
    expect(error).toMatchObject({ kind: "validation", status: 422 });
    assertRedacted(error);
    expect(response.bodyUsed).toBe(false);
    expect(json).not.toHaveBeenCalled();
    expect(text).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(errorLog).not.toHaveBeenCalled();
  });
  it("descarta detalhes Zod e erros de transporte", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify(secret), { headers: { "content-type": "application/json" } }),
        )
        .mockRejectedValueOnce(new Error(secret)),
    );
    const schema = z.string().refine(() => false, { message: secret });
    const invalid = await capturedError(apiRequest("/api/seguro", { ...options, schema }));
    expect(invalid).toMatchObject({ kind: "invalid_response" });
    assertRedacted(invalid);
    assertRedacted(await capturedError(apiRequest("/api/seguro", options)));
  });
  it("recusa identidade ausente ou divergente antes do transporte", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const missing = { sensitive: true, schema: z.string() } as unknown as ApiRequestOptions<string>;
    await expect(apiRequest("/api/seguro", missing)).rejects.toMatchObject({
      kind: "unauthorized",
    });
    await expect(
      apiRequest("/api/seguro", { ...options, expectedUserId: "user-b" }),
    ).rejects.toMatchObject({ kind: "unauthorized" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("regressao do transporte W1", () => {
  it.each([
    [401, "unauthorized"],
    [403, "forbidden"],
  ])("preserva HTTP %s com JSON invalido", async (status, kind) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("{", {
          status: Number(status),
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    await expect(apiRequest("/api/seguro", options)).rejects.toMatchObject({ kind, status });
  });
  it("cancela enquanto aguarda a sessao", async () => {
    getSession.mockReturnValue(new Promise(() => {}));
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const controller = new AbortController();
    const request = apiRequest("/api/seguro", { ...options, signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toMatchObject({ kind: "aborted" });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("limita espera pela sessao", async () => {
    getSession.mockReturnValue(new Promise(() => {}));
    await expect(apiRequest("/api/seguro", { ...options, timeoutMs: 10 })).rejects.toMatchObject({
      kind: "timeout",
    });
  });
});
