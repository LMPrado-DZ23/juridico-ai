import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const getSessionMock = vi.hoisted(() => vi.fn());
const sessionSignal = vi.hoisted(() => ({ controller: new AbortController() }));
vi.mock("../src/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: getSessionMock } },
  legacySessionSignal: () => sessionSignal.controller.signal,
}));

import { apiRequest, apiBinaryRequest, signedBinaryRequest } from "../src/services/api-client";
import { McpOperationResponseSchema } from "../src/modules/mcp/contracts/mcp";

const ResponseSchema = z.object({ ok: z.boolean() });

function response(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("apiRequest", () => {
  it("recusa token de outra identidade antes do fetch", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "token-sintetico", user: { id: "outra" } } },
      error: null,
    });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      apiRequest("/api/v1/sintetico", {
        schema: ResponseSchema,
        expectedUserId: "esperada",
      }),
    ).rejects.toMatchObject({ kind: "unauthorized", status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("omite cookies com identidade confirmada", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "token-sintetico", user: { id: "esperada" } } },
      error: null,
    });
    const fetchMock = vi.fn().mockResolvedValue(response(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await apiRequest("/api/v1/sintetico", { schema: ResponseSchema, expectedUserId: "esperada" });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ credentials: "omit" }),
    );
  });

  afterEach(() => {
    sessionSignal.controller = new AbortController();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("anexa o access token da sessão sem aceitar tenant do cliente", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "token-sintetico" } },
      error: null,
    });
    const fetchMock = vi.fn().mockResolvedValue(response(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/api/v1/sintetico", { schema: ResponseSchema });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer token-sintetico");
    expect(new Headers(init.headers).get("tenant")).toBeNull();
  });

  it("falha fechado quando a sessão não pode ser lida", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValueOnce({
      data: { session: null },
      error: new Error("session unavailable"),
    });

    await expect(apiRequest("/api/v1/sintetico", { schema: ResponseSchema })).rejects.toMatchObject(
      { kind: "unauthorized", status: 401 },
    );
  });

  it.each([
    [401, "unauthorized"],
    [403, "forbidden"],
    [404, "not_found"],
    [409, "conflict"],
    [422, "validation"],
    [429, "rate_limited"],
    [500, "server"],
  ] as const)("normaliza HTTP %s como %s", async (status, kind) => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(response(status, { detail: "erro sintético" })),
    );

    const request = apiRequest("/api/v1/sintetico", { schema: ResponseSchema });
    await expect(request).rejects.toMatchObject({ kind, status });
  });

  it("não mascara falha de conexão como sucesso", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network down")));

    await expect(apiRequest("/api/v1/sintetico", { schema: ResponseSchema })).rejects.toMatchObject(
      {
        kind: "offline",
      },
    );
  });

  it("valida a resposta com o contrato fornecido", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(200, { ok: "não é booleano" })));

    await expect(apiRequest("/api/v1/sintetico", { schema: ResponseSchema })).rejects.toMatchObject(
      {
        kind: "invalid_response",
      },
    );
  });

  it("valida a resposta MCP real através da fronteira HTTP", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        response(200, {
          operation_id: "11111111-1111-4111-8111-111111111111",
          tool: "consultar_processo",
          status: "SUCCEEDED",
          replayed: false,
          input_hash: "a".repeat(64),
          output_hash: "b".repeat(64),
          result: { case: { id: "caso-sintetico" } },
        }),
      ),
    );

    await expect(
      apiRequest("/api/v1/mcp/executar", {
        method: "POST",
        body: {
          tool: "consultar_processo",
          input: { case_id: "11111111-1111-4111-8111-111111111111" },
          idempotencyKey: "22222222-2222-4222-8222-222222222222",
        },
        schema: McpOperationResponseSchema,
      }),
    ).resolves.toMatchObject({ status: "SUCCEEDED", replayed: false });
  });

  it("envia JSON, credenciais e não adiciona identificador de empresa", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    const fetchMock = vi.fn().mockResolvedValue(response(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      apiRequest("/api/v1/sintetico", {
        method: "POST",
        body: { value: "sintético" },
        schema: ResponseSchema,
      }),
    ).resolves.toEqual({ ok: true });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe("include");
    expect(init.body).toBe(JSON.stringify({ value: "sintético" }));
    expect(JSON.stringify(init.headers)).not.toMatch(/tenant|company/i);
  });

  it.each(["https://exemplo.test", "//exemplo.test/coleta", "\\\\exemplo.test\\coleta"])(
    "rejeita URL fora da origem configurada (%s)",
    async (path) => {
      await expect(apiRequest(path, { schema: ResponseSchema })).rejects.toMatchObject({
        kind: "validation",
      });
    },
  );

  it("converte timeout em estado offline explícito", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_: string, init?: RequestInit) =>
          new Promise<Response>((_, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          }),
      ),
    );

    const request = apiRequest("/api/v1/sintetico", { schema: ResponseSchema, timeoutMs: 10 });
    const assertion = expect(request).rejects.toMatchObject({ kind: "timeout" });
    await vi.advanceTimersByTimeAsync(10);
    await assertion;
    vi.useRealTimers();
  });
  it.each([
    [
      () => new Response("{", { headers: { "content-type": "application/json" } }),
      "invalid_response",
    ],
    [
      () =>
        ({
          status: 200,
          ok: true,
          headers: new Headers({ "content-type": "application/json" }),
          json: async () => {
            throw new TypeError("stream failure");
          },
        }) as unknown as Response,
      "offline",
    ],
    [
      () =>
        ({
          status: 200,
          ok: true,
          headers: new Headers({ "content-type": "text/plain" }),
          text: async () => {
            throw new TypeError("stream failure");
          },
        }) as unknown as Response,
      "offline",
    ],
  ] as const)("classifica falhas ao consumir o corpo", async (makeResponse, kind) => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(makeResponse()));
    await expect(apiRequest("/api/v1/sintetico", { schema: ResponseSchema })).rejects.toMatchObject(
      { kind },
    );
  });

  it("preserva cancelamento durante a leitura do corpo", async () => {
    getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
    const caller = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => {
          caller.abort();
          throw new DOMException("Aborted", "AbortError");
        },
      }),
    );
    await expect(
      apiRequest("/api/v1/sintetico", { schema: ResponseSchema, signal: caller.signal }),
    ).rejects.toMatchObject({ kind: "aborted" });
  });

  it.each(["caller", "session", "timeout", "transport", "contract"] as const)(
    "classifica leitura binária interrompida ou inválida por %s",
    async (mode) => {
      getSessionMock.mockResolvedValue({ data: { session: null }, error: null });
      const caller = new AbortController();
      vi.useFakeTimers();
      let reading!: () => void;
      const started = new Promise<void>((resolve) => {
        reading = resolve;
      });
      vi.stubGlobal(
        "fetch",
        vi.fn(
          async (_url: string, init: RequestInit) =>
            ({
              status: 200,
              ok: true,
              headers: new Headers({ "content-type": "application/json" }),
              json: async () => {
                reading();
                if (mode === "contract") return { ok: "inválido" };
                if (mode === "transport") throw new TypeError("stream failure");
                return new Promise((_, reject) =>
                  init.signal?.addEventListener("abort", () =>
                    reject(new DOMException("Aborted", "AbortError")),
                  ),
                );
              },
            }) as unknown as Response,
        ),
      );
      const request = apiBinaryRequest("/api/v1/sintetico", {
        method: "POST",
        body: "sintético",
        schema: ResponseSchema,
        signal: caller.signal,
        timeoutMs: 10,
      });
      const assertion = expect(request).rejects.toMatchObject({
        kind:
          mode === "timeout"
            ? "timeout"
            : mode === "transport"
              ? "offline"
              : mode === "contract"
                ? "invalid_response"
                : "aborted",
      });
      await started;
      if (mode === "caller") caller.abort();
      if (mode === "session") sessionSignal.controller.abort();
      if (mode === "timeout") await vi.advanceTimersByTimeAsync(10);
      await assertion;
    },
  );

  it("classifica falha de leitura no erro do storage assinado", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 500,
        ok: false,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => {
          throw new TypeError("stream failure");
        },
      }),
    );
    await expect(
      signedBinaryRequest("https://storage.example.test/object", {
        method: "PUT",
        body: "sintético",
      }),
    ).rejects.toMatchObject({ kind: "offline" });
  });
});

describe("identidade vinculada à requisição", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it("recusa token de outra identidade antes de enviar a requisicao", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "token-sintetico", user: { id: "usuario-b" } } },
      error: null,
    });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      apiRequest("/api/v1/sintetico", {
        schema: ResponseSchema,
        expectedUserId: "usuario-a",
      }),
    ).rejects.toMatchObject({ kind: "unauthorized" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envia somente o token da identidade esperada", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-sintetica");
    getSessionMock.mockResolvedValueOnce({
      data: { session: { access_token: "token-sintetico", user: { id: "usuario-a" } } },
      error: null,
    });
    const fetchMock = vi.fn().mockResolvedValue(response(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await apiRequest("/api/v1/sintetico", { schema: ResponseSchema, expectedUserId: "usuario-a" });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe("omit");
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer token-sintetico");
  });
});
