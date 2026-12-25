const CACHE_NAME = "dz23-juridico-public-v6";
// Somente versões conhecidas como antigas podem ser removidas por este worker.
const RETIRED_CACHES = new Set([
  "dz23-juridico-v1.2",
  "dz23-juridico-v2",
  "dz23-juridico-public-v3",
  "dz23-juridico-public-v4",
  "dz23-juridico-public-v5",
]);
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
  const vary = response.headers.get("Vary") ?? "";
  if (
    response.status !== 200 ||
    response.type !== "basic" ||
    response.redirected ||
    !ASSET_TYPES[path].includes(type) ||
    /(?:^|,)\s*(?:private|no-store)\b/i.test(cacheControl) ||
    vary
      .split(",")
      .some((value) => ["*", "cookie", "authorization"].includes(value.trim().toLowerCase()))
  ) {
    throw new Error("Recurso público inválido para cache.");
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      // Uma instalação com a mesma versão nunca altera o cache já ativo.
      if (await caches.has(CACHE_NAME)) {
        const entries = await Promise.all(
          PUBLIC_ASSETS.map((path) => caches.match(path, { cacheName: CACHE_NAME })),
        );
        if (entries.some((entry) => !entry)) throw new Error("Cache público existente incompleto.");
        await self.skipWaiting();
        return;
      }
      const responses = await Promise.all(PUBLIC_ASSETS.map(publicAssetResponse));
      const cache = await caches.open(CACHE_NAME);
      const writes = await Promise.allSettled(
        responses.map((response, index) => cache.put(PUBLIC_ASSETS[index], response)),
      );
      const failure = writes.find((result) => result.status === "rejected");
      if (failure) {
        await caches.delete(CACHE_NAME);
        throw failure.reason;
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (names) => {
      await Promise.all(
        names.filter((name) => RETIRED_CACHES.has(name)).map((name) => caches.delete(name)),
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

  // Navegações não entram no cache. Somente a falha de rede usa a página pública.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        try {
          const offline = await caches.match("/offline.html", { cacheName: CACHE_NAME });
          if (!offline) return Response.error();
          const headers = new Headers();
          headers.set("Content-Type", "text/html; charset=utf-8");
          headers.set("Cache-Control", "no-store");
          headers.set("X-Content-Type-Options", "nosniff");
          headers.set("X-Frame-Options", "DENY");
          headers.set("Referrer-Policy", "no-referrer");
          headers.set(
            "Content-Security-Policy",
            "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
          );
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
  // A leitura usa apenas o cache instalado. Uma ausência nunca grava a resposta.
  event.respondWith(
    caches
      .match(url.pathname, { cacheName: CACHE_NAME })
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
        try {
          const url = new URL(client.url);
          return url.origin === self.location.origin && url.pathname === "/notificacoes";
        } catch {
          return false;
        }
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
