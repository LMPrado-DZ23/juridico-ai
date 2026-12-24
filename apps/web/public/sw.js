const CACHE_NAME = "dz23-juridico-v2";
const CACHE_PREFIX = "dz23-juridico-";
const PUBLIC_ASSETS = ["/offline.html", "/manifest.json", "/dz23-juridico-mark.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(
        PUBLIC_ASSETS.map(
          (path) =>
            new Request(new URL(path, self.location.origin), {
              credentials: "omit",
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (names) => {
      await Promise.all(
        names
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    }),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Nunca interceptar API ou recursos de outra origem.
  if (request.url.startsWith(self.location.origin + "/api/") || url.origin !== self.location.origin)
    return;

  // Navegações sempre consultam a rede. A resposta da página nunca é armazenada.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match("/offline.html")) ?? Response.error();
      }),
    );
    return;
  }

  if (request.headers.has("Authorization") || request.credentials === "include") return;
  if (url.search || !PUBLIC_ASSETS.includes(url.pathname)) return;
  event.respondWith(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => (await cache.match(url.pathname)) ?? fetch(request)),
  );
});
