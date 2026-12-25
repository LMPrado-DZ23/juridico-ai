const CACHE_NAME = "dz23-juridico-public-v6";
const CACHE_PREFIX = "dz23-juridico-";
const PUBLIC_ASSETS = ["/offline.html", "/manifest.json", "/dz23-juridico-mark.png"];
const ASSET_TYPES = {
  "/offline.html": ["text/html"],
  "/manifest.json": ["application/manifest+json", "application/json"],
  "/dz23-juridico-mark.png": ["image/png"],
};

async function publicAssetResponse(path) {
  const response = await fetch(
    new Request(new URL(path, self.location.origin), {
      credentials: "omit",
      cache: "reload",
      redirect: "error",
    }),
  );
  const type = (response.headers.get("Content-Type") ?? "").split(";", 1)[0].trim().toLowerCase();
  const cacheControl = response.headers.get("Cache-Control") ?? "";
  if (
    response.status !== 200 ||
    response.type !== "basic" ||
    response.redirected ||
    !ASSET_TYPES[path].includes(type) ||
    /(?:^|,)\s*(?:private|no-store)\b/i.test(cacheControl)
  ) {
    throw new Error("Recurso público inválido para cache.");
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all(PUBLIC_ASSETS.map(publicAssetResponse)).then(async (responses) => {
      const cache = await caches.open(CACHE_NAME);
      try {
        await Promise.all(
          responses.map((response, index) => cache.put(PUBLIC_ASSETS[index], response)),
        );
      } catch (error) {
        await caches.delete(CACHE_NAME);
        throw error;
      }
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
  if (
    request.method !== "GET" ||
    request.cache === "only-if-cached" ||
    request.headers.has("Authorization") ||
    request.headers.has("Range")
  )
    return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || /^\/api(?:\/|$)/i.test(url.pathname)) return;

  // Navigation responses never enter the cache. Only a network failure uses the public page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        try {
          const cache = await caches.open(CACHE_NAME);
          const offline = await cache.match("/offline.html");
          if (!offline) return Response.error();
          const headers = new Headers(offline.headers);
          headers.set("Content-Type", "text/html; charset=utf-8");
          headers.set("Cache-Control", "no-store");
          headers.set("X-Content-Type-Options", "nosniff");
          headers.set("X-Frame-Options", "DENY");
          headers.set("Referrer-Policy", "no-referrer");
          return new Response(offline.body, {
            status: 503,
            headers,
          });
        } catch {
          return Response.error();
        }
      }),
    );
    return;
  }

  if (url.search || !PUBLIC_ASSETS.includes(url.pathname)) return;
  // Cache reads are restricted to the installation cache. A miss never writes a response.
  event.respondWith(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.match(url.pathname))
      .catch(() => undefined)
      .then((cached) => cached ?? publicAssetResponse(url.pathname)),
  );
});

// O conteúdo recebido nunca é exibido ou persistido. O aviso é sempre neutro.
self.addEventListener("push", (event) => {
  event.waitUntil(
    self.registration.showNotification("DZ23 Jurídico.IA", {
      body: "Há uma atualização no DZ23.",
      icon: "/dz23-juridico-mark.png",
      tag: "dz23-atualizacao",
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const target = new URL("/notificacoes", self.location.origin).href;
      const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = clients.find((client) => {
        const url = new URL(client.url);
        return url.origin === self.location.origin && url.pathname === "/notificacoes";
      });
      if (existing) {
        try {
          return await existing.focus();
        } catch {
          // A aba pode ter sido fechada durante o clique.
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});
