import { readFileSync } from "node:fs";
import { createHash, webcrypto } from "node:crypto";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

type Handler = (event: {
  request?: { method: string; url: string; mode: string; credentials: string; headers: Headers };
  waitUntil?: (promise: Promise<unknown>) => void;
  respondWith?: (promise: Promise<unknown>) => void;
}) => void;

function createWorker() {
  function publicResponse(path: string) {
    const type =
      path === "/offline" ? "text/html" : path.endsWith(".png") ? "image/png" : "application/json";
    const response = new Response(
      readFileSync(
        resolve(process.cwd(), "public" + (path === "/offline" ? "/offline.html" : path)),
      ),
      {
        headers: { "Content-Type": type },
      },
    );
    Object.defineProperties(response, {
      type: { value: "basic" },
      url: { value: new URL(path, "https://dz23.example").href },
    });
    return response;
  }
  const handlers: Record<string, Handler> = {};
  const entries = new Map<string, Response>();
  const cache = {
    put: vi.fn(async (path: string, response: Response) => {
      entries.set(path, response);
    }),
    match: vi.fn(async (path: string): Promise<Response | undefined> => entries.get(path)),
  };
  const caches = {
    open: vi.fn().mockResolvedValue(cache),
    has: vi.fn().mockResolvedValue(false),
    match: cache.match,
    keys: vi.fn().mockResolvedValue(["dz23-juridico-v1.2", "other-app"]),
    delete: vi.fn().mockResolvedValue(true),
  };
  const fetch = vi.fn(async (request: Request) => {
    const path = new URL(request.url).pathname;
    return publicResponse(path);
  });
  const self = {
    location: { origin: "https://dz23.example" },
    addEventListener: (name: string, handler: Handler) => {
      handlers[name] = handler;
    },
    skipWaiting: vi.fn().mockResolvedValue(undefined),
    clients: { claim: vi.fn().mockResolvedValue(undefined) },
  };
  runInNewContext(readFileSync(resolve(process.cwd(), "public/sw.js"), "utf8"), {
    self,
    caches,
    fetch,
    URL,
    crypto: webcrypto,
    TextDecoder,
    TextEncoder,
    Uint8Array,
    Request,
    Response,
    Headers,
  });
  return { handlers, cache, caches, fetch };
}

describe("cache público do service worker", () => {
  it("instala somente arquivos públicos sem credenciais e remove apenas caches próprios antigos", async () => {
    const { handlers, cache, caches, fetch } = createWorker();
    let work: Promise<unknown> = Promise.resolve();
    handlers.install!({
      waitUntil: (promise) => {
        work = promise;
      },
    });
    await work;
    const requests = fetch.mock.calls.map(([request]) => request);
    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
      "/offline",
      "/manifest.json",
      "/dz23-juridico-mark.png",
    ]);
    expect(requests.every((request) => request.credentials === "omit")).toBe(true);
    expect(cache.put).toHaveBeenCalledTimes(3);
    handlers.activate!({
      waitUntil: (promise) => {
        work = promise;
      },
    });
    await work;
    expect(caches.delete).toHaveBeenCalledTimes(1);
    expect(caches.delete).toHaveBeenCalledWith("dz23-juridico-v1.2");
  });

  it("rejeita a instalação sem gravar cache quando o PNG tem conteúdo adulterado", async () => {
    const { handlers, cache, fetch } = createWorker();
    const corrupted = new Response(new Uint8Array([1, 2, 3]), {
      headers: { "Content-Type": "image/png" },
    });
    Object.defineProperties(corrupted, {
      type: { value: "basic" },
      url: { value: "https://dz23.example/dz23-juridico-mark.png" },
    });
    fetch.mockImplementation(async (request: Request) => {
      const path = new URL(request.url).pathname;
      if (path === "/dz23-juridico-mark.png") return corrupted;
      const response = new Response(
        readFileSync(
          resolve(process.cwd(), "public" + (path === "/offline" ? "/offline.html" : path)),
        ),
        {
          headers: { "Content-Type": path === "/offline" ? "text/html" : "application/json" },
        },
      );
      Object.defineProperties(response, {
        type: { value: "basic" },
        url: { value: new URL(path, "https://dz23.example").href },
      });
      return response;
    });
    let work: Promise<unknown> = Promise.resolve();
    handlers.install!({
      waitUntil: (promise) => {
        work = promise;
      },
    });
    await expect(work).rejects.toThrow("Recurso público inválido para cache.");
    expect(cache.put).not.toHaveBeenCalled();
  });

  it("não intercepta dados privados e usa página offline para navegação sem rede", async () => {
    const { handlers, cache, fetch } = createWorker();
    fetch.mockRejectedValueOnce(new Error("offline"));
    cache.match.mockResolvedValueOnce(
      (() => {
        const response = new Response(readFileSync(resolve(process.cwd(), "public/offline.html")), {
          headers: { "Content-Type": "text/html" },
        });
        Object.defineProperties(response, {
          type: { value: "basic" },
          url: { value: "https://dz23.example/offline" },
        });
        return response;
      })(),
    );
    const respondWith = vi.fn();
    const request = {
      method: "GET",
      url: "https://dz23.example/api/v1/processos",
      mode: "cors",
      credentials: "same-origin",
      headers: new Headers(),
    };
    handlers.fetch!({ request, respondWith });
    handlers.fetch!({ request: { ...request, url: "https://dz23.example/conta" }, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
    handlers.fetch!({
      request: {
        ...request,
        url: "https://dz23.example/processos",
        mode: "navigate",
        credentials: "include",
      },
      respondWith,
    });
    const response = (await respondWith.mock.calls[0]?.[0]) as Response;
    expect(response.status).toBe(503);
    expect(await response.text()).toContain("Você está sem conexão");
    expect(fetch).toHaveBeenCalledOnce();
    expect(cache.match).toHaveBeenCalledWith("/offline", {
      cacheName: "dz23-juridico-public-v10-841320f14e31",
    });
    expect(cache.put).not.toHaveBeenCalled();
  });
});

it("vincula a versao do cache ao conteudo dos recursos publicos", () => {
  const hash = createHash("sha256");
  for (const name of ["offline.html", "manifest.json", "dz23-juridico-mark.png"]) {
    const bytes = readFileSync(resolve(process.cwd(), "public", name));
    const content =
      name.endsWith(".html") || name.endsWith(".json")
        ? Buffer.from(
            new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/\r\n/g, "\n"),
          )
        : bytes;
    hash.update(name).update("\0").update(content);
  }
  const source = new TextDecoder("utf-8", { fatal: true }).decode(
    readFileSync(resolve(process.cwd(), "public/sw.js")),
  );
  expect(source).toContain(
    'const CACHE_NAME = "dz23-juridico-public-v10-' + hash.digest("hex").slice(0, 12) + '"',
  );
});

it("confere os hashes individuais usados na validacao de integridade", () => {
  const source = new TextDecoder("utf-8", { fatal: true }).decode(
    readFileSync(resolve(process.cwd(), "public/sw.js")),
  );
  const match = source.match(/const ASSET_HASHES = (\{[\s\S]*?\});/);
  expect(match).not.toBeNull();
  const hashes = JSON.parse(match![1]!) as Record<string, string>;
  for (const name of ["offline.html", "manifest.json", "dz23-juridico-mark.png"]) {
    const bytes = readFileSync(resolve(process.cwd(), "public", name));
    const content =
      name.endsWith(".html") || name.endsWith(".json")
        ? Buffer.from(
            new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/\r\n/g, "\n"),
          )
        : bytes;
    expect(hashes[name === "offline.html" ? "/offline" : "/" + name]).toBe(
      createHash("sha256").update(content).digest("hex"),
    );
  }
});
