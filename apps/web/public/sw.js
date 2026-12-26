const CACHE_NAME = "dz23-juridico-public-v10-841320f14e31";
// Somente versões conhecidas como antigas podem ser removidas por este worker.
const RETIRED_CACHES = new Set([
  "dz23-juridico-v1.2",
  "dz23-juridico-v2",
  "dz23-juridico-public-v3",
  "dz23-juridico-public-v4",
  "dz23-juridico-public-v5",
  "dz23-juridico-public-v6",
  "dz23-juridico-public-v7-c49767402e4d",
  "dz23-juridico-public-v8-1486f4214637",
  "dz23-juridico-public-v9-841320f14e31",
]);
const PUBLIC_ASSETS = ["/offline", "/manifest.json", "/dz23-juridico-mark.png"];
const ASSET_HASHES = {
  "/offline": "5363a5b2279c0d067d8ac88340573ec3800a4e06b2384227ce205f2576a00aee",
  "/manifest.json": "d2f6935f1b086b04e4d7f6fbef176f6865dcdb5a65637d980906f2e18b44ebea",
  "/dz23-juridico-mark.png": "426c23d3402f8ce8d0c1c0362ddd00dffb5828f13c67516116198fdf941f1f34"
};
const ASSET_TYPES = {
  "/offline": ["text/html"],
  "/manifest.json": ["application/manifest+json", "application/json"],
  "/dz23-juridico-mark.png": ["image/png"],
};

function isPublicAsset(response, path) {
  if (!response || !PUBLIC_ASSETS.includes(path)) return false;
  const type = (response.headers.get("Content-Type") ?? "").split(";", 1)[0].trim().toLowerCase();
  const cacheControl = response.headers.get("Cache-Control") ?? "";
  const vary = response.headers.get("Vary") ?? "";
  return (
    response.status === 200 &&
    response.type === "basic" &&
    !response.redirected &&
    response.url === new URL(path, self.location.origin).href &&
    ASSET_TYPES[path].includes(type) &&
    !/(?:^|,)\s*(?:private|no-store)\b/i.test(cacheControl) &&
    !vary
      .split(",")
      .some((value) => ["*", "cookie", "authorization"].includes(value.trim().toLowerCase()))
  );
}

async function hasExpectedContent(response, path) {
  if (!isPublicAsset(response, path)) return false;
  const limit = path.endsWith(".png") ? 262144 : 16384;
  const declared = Number(response.headers.get("Content-Length"));
  if (declared > limit) return false;
  const reader = response.clone().body?.getReader();
  if (!reader) return false;
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      void reader.cancel().catch(() => {});
      return false;
    }
    chunks.push(value);
  }
  const combined = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let bytes = combined;
  if (path === "/offline" || path.endsWith(".json")) {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/\r\n/g, "\n");
    bytes = new TextEncoder().encode(text);
  }
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
  return hex === ASSET_HASHES[path];
}

async function fetchPublicAsset(path) {
  return fetch(
    new Request(new URL(path, self.location.origin), {
      credentials: "omit",
      cache: "reload",
      redirect: "error",
    }),
  );
}

async function publicAssetResponse(path) {
  const response = await fetchPublicAsset(path);
  if (!(await hasExpectedContent(response, path))) {
    throw new Error("Recurso público inválido para cache.");
  }
  return response;
}

async function cachedPublicAsset(path) {
  const response = await caches.match(path, { cacheName: CACHE_NAME });
  try {
    return (await hasExpectedContent(response, path)) ? response : undefined;
  } catch {
    return undefined;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      // A atualização aguarda o encerramento das abas controladas para preservar edições.
      // Entradas válidas permanecem intactas. Uma instalação interrompida pode ser retomada.
      const entries = await Promise.all(PUBLIC_ASSETS.map(cachedPublicAsset));
      const missing = PUBLIC_ASSETS.filter((_path, index) => !entries[index]);
      if (missing.length === 0) {
        return;
      }
      const responses = await Promise.all(missing.map(publicAssetResponse));
      const cache = await caches.open(CACHE_NAME);
      const writes = await Promise.allSettled(
        responses.map((response, index) => cache.put(missing[index], response)),
      );
      const failure = writes.find((result) => result.status === "rejected");
      if (failure) {
        // Uma instalação concorrente pode usar o mesmo cache. Nunca o exclua aqui.
        throw failure.reason;
      }
      const verified = await Promise.all(PUBLIC_ASSETS.map(cachedPublicAsset));
      if (verified.some((entry) => !entry)) throw new Error("Cache público incompleto.");
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (names) => {
      // Uma falha ao remover um cache antigo não impede a ativação do worker atual.
      await Promise.allSettled(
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
      fetch(request, { cache: "no-store" }).catch(async () => {
        try {
          const offline = await cachedPublicAsset("/offline");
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
    cachedPublicAsset(url.pathname)
      .catch(() => undefined)
      .then((cached) => cached ?? publicAssetResponse(url.pathname))
      .catch(() => Response.error()),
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
