import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
    css: {
      transformer: 'lightningcss',
    },
    build: {
      target: 'esnext',
      cssCodeSplit: false, // Forçando CSS em um único bundle para evitar flash de conteúdo sem estilo
      reportCompressedSize: false,
      chunkSizeWarningLimit: 1000,
    },
    optimizeDeps: {
      include: ['recharts'],
    }
  }
});
