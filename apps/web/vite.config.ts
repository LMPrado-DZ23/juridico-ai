import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import tailwindcss from "@tailwindcss/vite";
import paginasEstaticas from "./ssg-pages.json";

export default defineConfig({
  // O pré-renderizador do Start usa a saída nativa dist/server durante o build.
  nitro: false,
  tanstackStart: {
    server: { entry: "server" },
    pages: paginasEstaticas.map((path) => ({ path })),
    prerender: {
      enabled: true,
      autoStaticPathsDiscovery: false,
      crawlLinks: false,
      failOnError: true,
      filter: (pagina: { path: string }) => paginasEstaticas.includes(pagina.path),
    },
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
