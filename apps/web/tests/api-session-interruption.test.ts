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

import { apiBinaryRequest, apiRequest, signedBinaryRequest } from "@/services/api-client";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function request(
  kind: "json" | "binary",
  signal: AbortSignal,
  schema: z.ZodType<{ ok: boolean }> = z.object({ ok: z.boolean() }),
) {
  const options = { signal, schema, timeoutMs: 1000 };
  return kind === "json"
    ? apiRequest("/api/v1/teste", options)
    : apiBinaryRequest("/api/v1/teste", { ...options, method: "POST", body: new Uint8Array([1]) });
}

beforeEach(() => {
  auth.controller = new AbortController();
  auth.getSession.mockReset().mockResolvedValue({
    data: { session: { user: { id: "usuario-sintetico" }, access_token: "token-sintetico" } },
    error: null,
  });
  vi.stubEnv("VITE_SUPABASE_URL", "https://auth.example.test");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "sintetico");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("interrupção do cliente HTTP", () => {
  it.each([
    ["json", "sessão"],
    ["json", "chamador"],
    ["binary", "sessão"],
    ["binary", "chamador"],
  ] as const)("%s descarta leitura tardia após cancelamento por %s", async (kind, source) => {
    const caller = new AbortController();
    const body = deferred<unknown>();
    const reading = deferred<void>();
    const json = vi.fn(() => {
      reading.resolve();
      return body.promise;
    });
    const validate = vi.fn((value: { ok: boolean }) => value);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json,
      }),
    );
    const pending = request(kind, caller.signal, z.object({ ok: z.boolean() }).transform(validate));
    const rejected = expect(pending).rejects.toMatchObject({ kind: "aborted" });
    await reading.promise;
    (source === "sessão" ? auth.controller : caller).abort();
    body.resolve({ ok: true });
    await rejected;
    expect(validate).not.toHaveBeenCalled();
  });

  it.each(["json", "binary"] as const)(
    "%s verifica cancelamento após validar o esquema",
    async (kind) => {
      const caller = new AbortController();
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValue(
            new Response('{"ok":true}', { headers: { "content-type": "application/json" } }),
          ),
      );
      const schema: z.ZodType<{ ok: boolean }> = z
        .object({ ok: z.boolean() })
        .transform((value) => {
          caller.abort();
          return value;
        });
      await expect(request(kind, caller.signal, schema)).rejects.toMatchObject({ kind: "aborted" });
    },
  );

  it.each(["json", "binary"] as const)("%s expira durante a validação da sessão", async (kind) => {
    vi.useFakeTimers();
    const session = deferred<unknown>();
    auth.getSession.mockReturnValue(session.promise);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const pending = request(kind, new AbortController().signal);
    const rejected = expect(pending).rejects.toMatchObject({ kind: "timeout" });
    await vi.advanceTimersByTimeAsync(1000);
    await rejected;
    session.resolve({ data: { session: null }, error: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["json", "binary"] as const)("%s cancela durante a validação da sessão", async (kind) => {
    const caller = new AbortController();
    const session = deferred<unknown>();
    const started = deferred<void>();
    auth.getSession.mockImplementation(() => {
      started.resolve();
      return session.promise;
    });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const pending = request(kind, caller.signal);
    const rejected = expect(pending).rejects.toMatchObject({ kind: "aborted" });
    await started.promise;
    caller.abort();
    await rejected;
    session.resolve({ data: { session: null }, error: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("descarta resposta assinada recebida após cancelamento", async () => {
    const caller = new AbortController();
    const response = deferred<Response>();
    const started = deferred<void>();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        started.resolve();
        return response.promise;
      }),
    );
    const pending = signedBinaryRequest("https://storage.example.test/arquivo", {
      body: new Uint8Array([1]),
      method: "PUT",
      signal: caller.signal,
    });
    const rejected = expect(pending).rejects.toMatchObject({ kind: "aborted" });
    await started.promise;
    caller.abort();
    response.resolve(new Response(null, { status: 200 }));
    await rejected;
  });
});
