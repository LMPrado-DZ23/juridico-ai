import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import paginasEstaticas from "./ssg-pages.json";

// O runtime de produção serve offline.html pela URL limpa /offline.
// Mantém a mesma resposta pública no servidor de desenvolvimento.
function offlinePublico(): Plugin {
  return {
    name: "dz23-offline-publico",
    enforce: "pre",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.method !== "GET" || request.url !== "/offline") return next();
        const content = readFileSync(new URL("./public/offline.html", import.meta.url));
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
        response.end(content);
      });
    },
  };
}

export default defineConfig({
  // A etapa de pré-renderização usa a saída nativa do Start.
  ...(process.env.DZ23_PRERENDER_STAGE === "1" ? { nitro: false } : {}),
  tanstackStart: {
    server: { entry: "server" },
    ...(process.env.DZ23_PRERENDER_STAGE === "1"
      ? {
          pages: paginasEstaticas.map((path) => ({ path })),
          prerender: {
            enabled: true,
            autoStaticPathsDiscovery: false,
            crawlLinks: false,
            failOnError: true,
            filter: (pagina: { path: string }) => paginasEstaticas.includes(pagina.path),
          },
        }
      : {}),
    sitemap: { enabled: false },
  },
  vite: {
    plugins: [offlinePublico(), tailwindcss()],
    css: {
      transformer: "lightningcss",
    },
    build: {
      target: "esnext",
      cssCodeSplit: false, // Forçando CSS em um único bundle para evitar flash de conteúdo sem estilo
      reportCompressedSize: false,
      chunkSizeWarningLimit: 1000,
    },
    optimizeDeps: {
      include: ["recharts"],
    },
  },
});
