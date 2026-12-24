import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

type Handler = (event: {
  request?: { method: string; url: string; mode: string; credentials: string; headers: Headers };
  waitUntil?: (promise: Promise<unknown>) => void;
  respondWith?: (promise: Promise<unknown>) => void;
}) => void;

function createWorker() {
  const handlers: Record<string, Handler> = {};
  const cache = {
    addAll: vi.fn((_requests: Request[]) => Promise.resolve()),
    match: vi.fn((_path: string) => Promise.resolve("offline")),
  };
  const caches = {
    open: vi.fn().mockResolvedValue(cache),
    keys: vi.fn().mockResolvedValue(["dz23-juridico-v1.2", "other-app"]),
    delete: vi.fn().mockResolvedValue(true),
  };
  const fetch = vi.fn().mockRejectedValue(new Error("offline"));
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
    Request,
    Response,
  });
  return { handlers, cache, caches, fetch };
}

describe("cache público do service worker", () => {
  it("instala somente arquivos públicos sem credenciais e remove apenas caches próprios antigos", async () => {
    const { handlers, cache, caches } = createWorker();
    let work: Promise<unknown> = Promise.resolve();
    handlers.install!({
      waitUntil: (promise) => {
        work = promise;
      },
    });
    await work;
    const requests = cache.addAll.mock.calls[0]?.[0] as Request[];
    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
      "/offline.html",
      "/manifest.json",
      "/dz23-juridico-mark.png",
    ]);
    expect(requests.every((request) => request.credentials === "omit")).toBe(true);
    handlers.activate!({
      waitUntil: (promise) => {
        work = promise;
      },
    });
    await work;
    expect(caches.delete).toHaveBeenCalledTimes(1);
    expect(caches.delete).toHaveBeenCalledWith("dz23-juridico-v1.2");
  });

  it("não intercepta dados privados e usa página offline para navegação sem rede", async () => {
    const { handlers, cache, fetch } = createWorker();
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
    await expect(respondWith.mock.calls[0]?.[0]).resolves.toBe("offline");
    expect(fetch).toHaveBeenCalledOnce();
    expect(cache.match).toHaveBeenCalledWith("/offline.html");
    expect(cache.addAll).not.toHaveBeenCalled();
  });
});
