// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const sw = readFileSync(resolve(process.cwd(), "public/sw.js"), "utf8");
const offlinePage = readFileSync(resolve(process.cwd(), "public/offline.html"), "utf8");
const root = readFileSync(resolve(process.cwd(), "src/routes/__root.tsx"), "utf8");
const privateArea = readFileSync(
  resolve(process.cwd(), "src/components/layout/PrivateArea.tsx"),
  "utf8",
);

type WorkerRequest = {
  method: string;
  url: string;
  mode: string;
  credentials: string;
  headers: { has: (name: string) => boolean };
};

type WorkerEvent = {
  request?: WorkerRequest;
  respondWith?: (response: Promise<unknown>) => void;
  waitUntil?: (promise: Promise<unknown>) => void;
};

function createWorker(networkFetch = vi.fn(), initialCacheNames: string[] = []) {
  const handlers = new Map<string, (event: WorkerEvent) => void>();
  const cacheData = new Map<string, Map<string, unknown>>();
  const cacheObjects = new Map<
    string,
    {
      addAll: ReturnType<typeof vi.fn>;
      match: ReturnType<typeof vi.fn>;
      put: ReturnType<typeof vi.fn>;
    }
  >();
  const openCache = (name: string) => {
    if (cacheObjects.has(name)) return cacheObjects.get(name)!;
    const entries = new Map<string, unknown>();
    cacheData.set(name, entries);
    const openedCache = {
      addAll: vi.fn(async (urls: string[]) => {
        for (const url of urls) entries.set(url, { url });
      }),
      match: vi.fn(async (request: string | { url: string }) =>
        entries.get(typeof request === "string" ? request : request.url),
      ),
      put: vi.fn(async (request: { url: string }, response: unknown) => {
        entries.set(request.url, response);
      }),
    };
    cacheObjects.set(name, openedCache);
    return openedCache;
  };
  for (const name of initialCacheNames) openCache(name);
  const cache = openCache("dz23-juridico-static-v2");
  const cacheStorage = {
    open: vi.fn(async (name: string) => openCache(name)),
    match: vi.fn(async (request: string | { url: string }) => {
      const key = typeof request === "string" ? request : request.url;
      for (const entries of cacheData.values()) {
        if (entries.has(key)) return entries.get(key);
      }
      return undefined;
    }),
    keys: vi.fn(async () => [...cacheData.keys()]),
    delete: vi.fn(async (name: string) => cacheData.delete(name)),
  };
  const self = {
    location: { origin: "https://app.example.test" },
    clients: { claim: vi.fn(async () => undefined) },
    skipWaiting: vi.fn(async () => undefined),
    addEventListener: vi.fn((name: string, callback: (event: WorkerEvent) => void) => {
      handlers.set(name, callback);
    }),
  };

  runInNewContext(sw, { self, caches: cacheStorage, fetch: networkFetch, URL, Promise });
  return { handlers, cache, cacheStorage, self };
}

function request(url: string, mode = "no-cors") {
  return {
    method: "GET",
    url: `https://app.example.test${url}`,
    mode,
    credentials: "same-origin",
    headers: { has: () => false },
  };
}

describe("F1-10 — cache offline sem conteúdo de sessão", () => {
  it("pré-armazena somente a página offline e o manifesto", async () => {
    const { handlers, cache, self } = createWorker();
    let installPromise: Promise<unknown> | undefined;

    handlers.get("install")?.({
      waitUntil: (promise: Promise<unknown>) => {
        installPromise = promise;
      },
    });
    await installPromise;

    expect(offlinePage.replace(/\s+/g, " ")).toContain(
      "dados de casos e telas autenticadas não ficam disponíveis offline",
    );
    expect(cache.addAll).toHaveBeenCalledWith(["/offline.html", "/manifest.json"]);
    expect(self.skipWaiting).not.toHaveBeenCalled();
    expect(self.clients.claim).not.toHaveBeenCalled();
  });

  it("remove somente caches DZ23 antigos quando o worker ativa", async () => {
    const { handlers, cacheStorage, self } = createWorker(vi.fn(), [
      "dz23-juridico-static-v1",
      "other-app-cache",
    ]);
    let activationPromise: Promise<unknown> | undefined;

    handlers.get("activate")?.({
      waitUntil: (promise) => {
        activationPromise = promise;
      },
    });
    await activationPromise;

    await expect(cacheStorage.keys()).resolves.toEqual([
      "other-app-cache",
      "dz23-juridico-static-v2",
    ]);
    expect(cacheStorage.delete).toHaveBeenCalledWith("dz23-juridico-static-v1");
    expect(self.clients.claim).toHaveBeenCalledOnce();
  });

  it("não intercepta APIs nem guarda HTML same-origin autenticado no Cache Storage", async () => {
    const response = {
      status: 200,
      type: "basic",
      body: "conteúdo privado da sessão atual",
      clone: vi.fn(() => response),
    };
    const networkFetch = vi.fn(async () => response);
    const { handlers, cache, cacheStorage } = createWorker(networkFetch);
    let navigationResponse: unknown;

    handlers.get("fetch")?.({
      request: request("/casos/privado", "navigate"),
      respondWith: (promise: Promise<unknown>) => (navigationResponse = promise),
    });
    await expect(navigationResponse).resolves.toBe(response);

    let apiIntercepted = false;
    handlers.get("fetch")?.({
      request: request("/api/v1/casos", "cors"),
      respondWith: () => (apiIntercepted = true),
    });

    expect(networkFetch).toHaveBeenCalledTimes(1);
    expect(cache.put).not.toHaveBeenCalled();
    expect(cacheStorage.match).not.toHaveBeenCalled();
    expect(apiIntercepted).toBe(false);
  });

  it("usa apenas a página pública offline quando uma navegação falha sem conexão", async () => {
    const offlineResponse = { html: true };
    const networkFetch = vi.fn(async () => {
      throw new Error("offline");
    });
    const { handlers, cacheStorage } = createWorker(networkFetch);
    cacheStorage.match.mockResolvedValueOnce(offlineResponse);
    let navigationResponse: unknown;

    handlers.get("fetch")?.({
      request: request("/painel", "navigate"),
      respondWith: (promise: Promise<unknown>) => (navigationResponse = promise),
    });

    await expect(navigationResponse).resolves.toBe(offlineResponse);
    expect(cacheStorage.match).toHaveBeenCalledWith("/offline.html");
  });

  it("guarda assets fingerprintados do build e não caches URLs dinâmicas", async () => {
    const response = { status: 200, type: "basic", clone: vi.fn(() => response) };
    const networkFetch = vi.fn(async () => response);
    const { handlers, cache } = createWorker(networkFetch);
    let assetResponse: unknown;

    handlers.get("fetch")?.({
      request: request("/assets/_clientId-C6cw92bN.js"),
      respondWith: (promise: Promise<unknown>) => (assetResponse = promise),
    });
    await assetResponse;

    let signedUrlIntercepted = false;
    handlers.get("fetch")?.({
      request: request("/assets/_clientId-C6cw92bN.js?token=private"),
      respondWith: () => (signedUrlIntercepted = true),
    });

    expect(cache.put).toHaveBeenCalledTimes(1);
    expect(signedUrlIntercepted).toBe(false);
  });

  it("não registra identificadores ou e-mail no listener global de autenticação", () => {
    expect(`${root}\n${privateArea}`).not.toMatch(/session\?\.user\?\.email/);
    expect(`${root}\n${privateArea}`).not.toMatch(/session\?\.user\?\.id/);
    expect(privateArea).toMatch(/removeQueries\(\{ predicate:/);
  });
});
