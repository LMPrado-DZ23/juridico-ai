import { afterEach, expect, it, vi } from "vitest";
import { z } from "zod";

const state = vi.hoisted(() => ({ controller: new AbortController() }));
vi.mock("@/integrations/supabase/client", () => ({
  legacySessionSignal: () => state.controller.signal,
  supabase: { auth: { getSession: async () => ({ data: { session: null }, error: null }) } },
}));
import { apiRequest } from "@/services/api-client";

afterEach(() => {
  vi.unstubAllGlobals();
  state.controller = new AbortController();
});

it.each(["/api/../segredo", "/api/%2e%2e/segredo", "/api/%252e%252e/segredo", "/api/%5csegredo"])(
  "rejeita traversal %s antes do fetch",
  async (path) => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await expect(apiRequest(path, { schema: z.string() })).rejects.toMatchObject({
      kind: "validation",
    });
    expect(fetcher).not.toHaveBeenCalled();
  },
);

it("aborta a requisição em andamento ao invalidar a sessão", async () => {
  let started!: () => void;
  const ready = new Promise<void>((resolve) => {
    started = resolve;
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(
      (_url: string, options: RequestInit) =>
        new Promise((_resolve, reject) => {
          options.signal!.addEventListener("abort", () =>
            reject(new DOMException("Abortado", "AbortError")),
          );
          started();
        }),
    ),
  );
  const pending = apiRequest("/api/teste", { schema: z.string() });
  await ready;
  state.controller.abort();
  await expect(pending).rejects.toMatchObject({ kind: "aborted" });
});
