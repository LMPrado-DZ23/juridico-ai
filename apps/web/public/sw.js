const CACHE_NAME = "dz23-juridico-v1.2";
const ASSETS_TO_CACHE = ["/", "/manifest.json"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then(async (cacheNames) => {
        await Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName)),
        );
        const cache = await caches.open(CACHE_NAME);
        const requests = await cache.keys();
        await Promise.all(
          requests
            .filter(
              (request) => request.url.includes("/api/") || request.headers.has("Authorization"),
            )
            .map((request) => cache.delete(request)),
        );
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  // Dados de API e requisições autenticadas nunca entram no Cache Storage.
  const url = event.request.url;
  if (
    url.includes("supabase.co") ||
    url.includes("api.openai.com") ||
    (url.startsWith(self.location.origin + "/api/") && url.startsWith(self.location.origin)) ||
    event.request.headers.has("Authorization") ||
    event.request.credentials === "include"
  ) {
    return;
  }

  event.respondWith(
    caches
      .match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;

        return fetch(event.request).then((networkResponse) => {
          if (
            !networkResponse ||
            networkResponse.status !== 200 ||
            networkResponse.type !== "basic"
          ) {
            return networkResponse;
          }

          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            if (event.request.url.startsWith(self.location.origin)) {
              cache.put(event.request, responseToCache);
            }
          });

          return networkResponse;
        });
      })
      .catch(() => {
        // Fallback response for images/pages when offline
        if (event.request.mode === "navigate") {
          return caches.match("/");
        }
      }),
  );
});
