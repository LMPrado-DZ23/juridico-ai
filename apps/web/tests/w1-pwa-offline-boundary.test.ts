// @vitest-environment node
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

type FetchEvent = {
  request: Request & { mode: string };
  respondWith: ReturnType<typeof vi.fn>;
};
type LifetimeEvent = { waitUntil: (promise: Promise<unknown>) => void };

async function responseFrom(respondWith: ReturnType<typeof vi.fn>): Promise<Response> {
  const promise = respondWith.mock.calls[0]?.[0];
  if (!promise) throw new Error("Resposta ausente");
  return (await promise) as Response;
}

function publicResponse(path: string, body?: string, contentType?: string) {
  const type =
    contentType ??
    (path.endsWith(".png") ? "image/png" : path === "/offline" ? "text/html" : "application/json");
  const content = body ?? readFileSync("public" + (path === "/offline" ? "/offline.html" : path));
  const response = new Response(content, { headers: { "Content-Type": type } });
  Object.defineProperties(response, {
    type: { value: "basic" },
    url: { value: new URL(path, "https://app.test").href },
  });
  return response;
}

function worker() {
  const handlers: Record<string, (event: never) => void> = {};
  const entries = new Map<string, Response>();
  const put = vi.fn(async (path: string, response: Response) => {
    entries.set(path, response);
  });
  const match = vi.fn(async (path: string): Promise<Response | undefined> => entries.get(path));
  const open = vi.fn(async (_name: string) => ({ put, match }));
  const has = vi.fn(async (_name: string) => false);
  const keys = vi.fn(async () => [
    "dz23-juridico-v2",
    "dz23-juridico-public-v3",
    "dz23-juridico-public-v4",
    "dz23-juridico-public-v5",
    "other",
  ]);
  const del = vi.fn(async (_name: string) => true);
  const claim = vi.fn(async () => {});
  const skipWaiting = vi.fn(async () => {});
  const showNotification = vi.fn(async () => {});
  const openWindow = vi.fn(async (_url: string) => {});
  const fetch = vi.fn(async (request: Request): Promise<Response> => {
    const path = new URL(request.url).pathname;
    return publicResponse(path);
  });
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: {
      location: { origin: "https://app.test" },
      addEventListener: (name: string, handler: (event: never) => void) => {
        handlers[name] = handler;
      },
      clients: { claim, matchAll: async () => [], openWindow },
      registration: { showNotification },
      skipWaiting,
    },
    caches: { open, has, keys, delete: del, match },
    URL,
    crypto: webcrypto,
    TextDecoder,
    TextEncoder,
    Uint8Array,
    Request,
    Response,
    Headers,
    fetch,
  });
  function lifetime(name: string) {
    let pending: Promise<unknown> | undefined;
    const event: LifetimeEvent = {
      waitUntil: (promise) => {
        pending = promise;
      },
    };
    handlers[name]?.(event as never);
    if (!pending) throw new Error("Evento sem waitUntil");
    return pending;
  }
  function request(
    path: string,
    options: {
      method?: string;
      mode?: string;
      credentials?: string;
      auth?: boolean;
      range?: boolean;
    } = {},
  ) {
    const respondWith = vi.fn();
    const event: FetchEvent = {
      request: {
        url: new URL(path, "https://app.test").href,
        method: options.method ?? "GET",
        mode: options.mode ?? "cors",
        credentials: options.credentials ?? "same-origin",
        headers: new Headers({
          ...(options.auth ? { Authorization: "Bearer test" } : {}),
          ...(options.range ? { Range: "bytes=0-10" } : {}),
        }),
      } as Request & { mode: string },
      respondWith,
    };
    handlers.fetch?.(event as never);
    return respondWith;
  }
  return {
    lifetime,
    request,
    put,
    match,
    open,
    has,
    keys,
    del,
    claim,
    skipWaiting,
    fetch,
    showNotification,
    openWindow,
    handlers,
  };
}

describe("W1 — limites PWA e offline", () => {
  it("instala apenas recursos públicos sem credenciais ou redirecionamentos", async () => {
    const sw = worker();
    await sw.lifetime("install");
    const requests = sw.fetch.mock.calls.map(([request]) => request);
    expect(requests.map((r) => new URL(r.url).pathname)).toEqual([
      "/offline",
      "/manifest.json",
      "/dz23-juridico-mark.png",
    ]);
    expect(requests.every((r) => r.credentials === "omit" && r.redirect === "error")).toBe(true);
    expect(sw.put).toHaveBeenCalledTimes(3);
    expect(sw.skipWaiting).not.toHaveBeenCalled();
  });

  it("não ativa instalação incompleta e remove somente caches antigos próprios", async () => {
    const sw = worker();
    sw.fetch.mockRejectedValueOnce(new Error("rede"));
    await expect(sw.lifetime("install")).rejects.toThrow("rede");
    expect(sw.skipWaiting).not.toHaveBeenCalled();
    await sw.lifetime("activate");
    expect(sw.del.mock.calls).toEqual([
      ["dz23-juridico-v2"],
      ["dz23-juridico-public-v3"],
      ["dz23-juridico-public-v4"],
      ["dz23-juridico-public-v5"],
    ]);
    expect(sw.claim).toHaveBeenCalledOnce();
  });

  it("não ativa cache parcialmente gravado se uma escrita falhar", async () => {
    const sw = worker();
    sw.put.mockRejectedValueOnce(new Error("quota"));
    await expect(sw.lifetime("install")).rejects.toThrow("quota");
    expect(sw.del).not.toHaveBeenCalled();
    expect(sw.skipWaiting).not.toHaveBeenCalled();
  });

  it("preserva cache existente e versões desconhecidas durante atualização", async () => {
    const sw = worker();
    sw.has.mockResolvedValueOnce(true);
    sw.match.mockImplementation(async (path) => publicResponse(path));
    await sw.lifetime("install");
    expect(sw.put).not.toHaveBeenCalled();
    expect(sw.del).not.toHaveBeenCalled();
    sw.keys.mockResolvedValueOnce(["dz23-juridico-public-v7", "dz23-juridico-public-v5"]);
    await sw.lifetime("activate");
    expect(sw.del.mock.calls).toEqual([["dz23-juridico-public-v5"]]);
  });

  it("ativa o worker mesmo quando a limpeza de um cache antigo falha", async () => {
    const sw = worker();
    sw.del.mockRejectedValueOnce(new Error("storage"));
    await sw.lifetime("activate");
    expect(sw.claim).toHaveBeenCalledOnce();
  });

  it("descarta respostas de cache sintéticas e busca o recurso público válido", async () => {
    const sw = worker();
    sw.match.mockResolvedValueOnce(new Response("conteúdo adulterado"));
    const response = await responseFrom(sw.request("/manifest.json"));
    expect(await response.text()).toBe(readFileSync("public/manifest.json", "utf8"));
    expect(sw.fetch).toHaveBeenCalledOnce();
  });

  it("exibe push neutro e abre somente a central sem usar o payload", async () => {
    const sw = worker();
    await sw.lifetime("push");
    expect(sw.showNotification).toHaveBeenCalledWith("DZ23 Jurídico.IA", {
      body: "Há uma atualização no DZ23.",
      icon: "/dz23-juridico-mark.png",
      tag: "dz23-atualizacao",
    });
    const close = vi.fn();
    let pending: Promise<unknown> | undefined;
    sw.handlers.notificationclick?.({
      notification: { close },
      waitUntil: (p: Promise<unknown>) => {
        pending = p;
      },
    } as never);
    await pending;
    expect(close).toHaveBeenCalledOnce();
    expect(sw.openWindow).toHaveBeenCalledWith("https://app.test/notificacoes");
  });

  it("não intercepta APIs, credenciais, escritas, outras origens ou recursos privados", () => {
    const sw = worker();
    for (const [path, options] of [
      ["/api", {}],
      ["/api/processos", { mode: "navigate" }],
      ["/privado", {}],
      ["https://outro.test/manifest.json", {}],
      ["/manifest.json?token=test", {}],
      ["/manifest.json", { auth: true }],
      ["/manifest.json", { range: true }],
      ["/manifest.json", { method: "POST" }],
      ["/privado", { mode: "navigate", auth: true }],
    ] as const)
      expect(sw.request(path, options)).not.toHaveBeenCalled();
  });

  it("serve imagens públicas instaladas mesmo com credenciais do navegador", async () => {
    const sw = worker();
    sw.match.mockResolvedValueOnce(publicResponse("/dz23-juridico-mark.png"));
    const result = sw.request("/dz23-juridico-mark.png", { credentials: "include" });
    expect((await (await responseFrom(result)).arrayBuffer()).byteLength).toBe(
      readFileSync("public/dz23-juridico-mark.png").byteLength,
    );
    expect(sw.fetch).not.toHaveBeenCalled();
  });

  it.each([
    { status: 204, type: "text/html", control: "public" },
    { status: 200, type: "text/plain", control: "public" },
    { status: 200, type: "text/html", control: "private, max-age=60" },
    { status: 200, type: "text/html", control: "no-store" },
  ])("recusa resposta insegura na instalação %o", async ({ status, type, control }) => {
    const sw = worker();
    const response = new Response(status === 204 ? null : "conteúdo", {
      status,
      headers: { "Content-Type": type, "Cache-Control": control },
    });
    Object.defineProperties(response, {
      type: { value: "basic" },
      url: { value: "https://app.test/offline" },
    });
    sw.fetch.mockResolvedValueOnce(response);
    await expect(sw.lifetime("install")).rejects.toThrow("Recurso público inválido");
    expect(sw.put).not.toHaveBeenCalled();
    expect(sw.skipWaiting).not.toHaveBeenCalled();
  });

  it("usa a rede na navegação e recorre somente à página pública se a rede falhar", async () => {
    const sw = worker();
    const online = sw.request("/privado", { mode: "navigate" });
    expect(await online.mock.calls[0]?.[0]).toBeInstanceOf(Response);
    expect(sw.open).not.toHaveBeenCalled();
    sw.fetch.mockRejectedValueOnce(new Error("offline"));
    sw.match.mockResolvedValueOnce(publicResponse("/offline"));
    const offline = sw.request("/privado", { mode: "navigate" });
    const response = await responseFrom(offline);
    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(await response.text()).toContain("Sem conexão");
    expect(sw.match).toHaveBeenCalledWith("/offline", {
      cacheName: "dz23-juridico-public-v10-841320f14e31",
    });
  });

  it("não transforma falha de armazenamento em falha de rede para recurso público", async () => {
    const sw = worker();
    sw.match.mockRejectedValueOnce(new Error("storage"));
    const result = sw.request("/manifest.json");
    expect(await (await responseFrom(result)).text()).toBe(
      readFileSync("public/manifest.json", "utf8"),
    );
    expect(sw.fetch).toHaveBeenCalledOnce();
  });
});

it("não ativa se a leitura após a gravação não confirmar todos os recursos", async () => {
  const sw = worker();
  sw.put.mockImplementationOnce(async () => {});
  await expect(sw.lifetime("install")).rejects.toThrow("Cache público incompleto");
  expect(sw.skipWaiting).not.toHaveBeenCalled();
});

it("recusa fallback privado ou adulterado sem gravar no cache", async () => {
  const sw = worker();
  const response = publicResponse("/manifest.json", "resposta da rede");
  response.headers.set("Cache-Control", "private");
  sw.fetch.mockResolvedValueOnce(response);
  const result = await responseFrom(sw.request("/manifest.json"));
  expect(result.type).toBe("error");
  expect(sw.put).not.toHaveBeenCalled();
});

it("recusa conteúdo acima do limite antes de armazenar", async () => {
  const sw = worker();
  sw.fetch.mockResolvedValueOnce(publicResponse("/offline", "x".repeat(16385)));
  await expect(sw.lifetime("install")).rejects.toThrow();
  expect(sw.put).not.toHaveBeenCalled();
});

it("não guarda navegação privada nem usa o cache HTTP na rede", async () => {
  const sw = worker();
  const privateResponse = new Response("conteúdo sintético privado", {
    headers: { "Cache-Control": "private, no-store" },
  });
  sw.fetch.mockResolvedValueOnce(privateResponse);
  const result = await responseFrom(
    sw.request("/processos/segredo?pagina=2", { mode: "navigate" }),
  );
  expect(await result.text()).toBe("conteúdo sintético privado");
  expect(sw.fetch).toHaveBeenCalledWith(expect.anything(), { cache: "no-store" });
  expect(sw.put).not.toHaveBeenCalled();
  expect(sw.match).not.toHaveBeenCalled();
});

it("não usa conteúdo privado como fallback quando a página offline foi adulterada", async () => {
  const sw = worker();
  sw.fetch.mockRejectedValueOnce(new Error("offline"));
  sw.match.mockResolvedValueOnce(publicResponse("/offline", "conteúdo privado sintético"));
  const result = await responseFrom(sw.request("/processos/segredo", { mode: "navigate" }));
  expect(result.type).toBe("error");
  expect(sw.put).not.toHaveBeenCalled();
});

it("recusa recursos públicos com Vary de identidade ou conteúdo diferente do hash", async () => {
  for (const vary of ["Cookie", "Authorization", "*"]) {
    const sw = worker();
    const response = publicResponse("/manifest.json");
    response.headers.set("Vary", vary);
    sw.fetch.mockResolvedValueOnce(response);
    const result = await responseFrom(sw.request("/manifest.json"));
    expect(result.type).toBe("error");
    expect(sw.put).not.toHaveBeenCalled();
  }
});

it("não força a ativação de atualização enquanto houver clientes antigos", async () => {
  const sw = worker();
  await sw.lifetime("install");
  expect(sw.skipWaiting).not.toHaveBeenCalled();
  expect(sw.claim).not.toHaveBeenCalled();
});
