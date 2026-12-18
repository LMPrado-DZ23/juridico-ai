import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { apiRequest } from "../src/services/api-client";

const ResponseSchema = z.object({ ok: z.boolean() });

function response(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("apiRequest", () => {
  it.each([
    [401, "unauthorized"],
    [403, "forbidden"],
    [404, "not_found"],
    [409, "conflict"],
    [422, "validation"],
    [429, "rate_limited"],
    [500, "server"],
  ] as const)("normaliza HTTP %s como %s", async (status, kind) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(response(status, { detail: "erro sintético" })),
    );

    const request = apiRequest("/api/v1/sintetico", { schema: ResponseSchema });
    await expect(request).rejects.toMatchObject({ kind, status });
  });

  it("não mascara falha de conexão como sucesso", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network down")));

    await expect(apiRequest("/api/v1/sintetico", { schema: ResponseSchema })).rejects.toMatchObject(
      {
        kind: "offline",
      },
    );
  });

  it("valida a resposta com o contrato fornecido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(200, { ok: "não é booleano" })));

    await expect(apiRequest("/api/v1/sintetico", { schema: ResponseSchema })).rejects.toMatchObject(
      {
        kind: "invalid_response",
      },
    );
  });

  it("envia JSON, credenciais e não adiciona identificador de empresa", async () => {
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

  it("rejeita URL absoluta para impedir bypass do endpoint configurado", async () => {
    await expect(
      apiRequest("https://exemplo.test", { schema: ResponseSchema }),
    ).rejects.toMatchObject({
      kind: "validation",
    });
  });

  it("converte timeout em estado offline explícito", async () => {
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
    const assertion = expect(request).rejects.toMatchObject({ kind: "offline" });
    await vi.advanceTimersByTimeAsync(10);
    await assertion;
    vi.useRealTimers();
  });
});
