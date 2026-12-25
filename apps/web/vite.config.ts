import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import tailwindcss from "@tailwindcss/vite";
import paginasEstaticas from "./ssg-pages.json";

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
    plugins: [tailwindcss()],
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
