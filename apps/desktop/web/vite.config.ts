import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const desktopWebDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = resolve(desktopWebDir, "../../..");

export default defineConfig({
  root: desktopWebDir,
  publicDir: resolve(repoRoot, "apps/web/public"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(repoRoot, "apps/web/src"),
    },
  },
  build: {
    outDir: resolve(repoRoot, "apps/desktop/dist"),
    emptyOutDir: true,
    target: "esnext",
    cssCodeSplit: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("@tanstack")) return "tanstack";
            if (id.includes("@radix-ui")) return "radix";
            if (id.includes("/react/") || id.includes("/react-dom/")) return "react";
          }

          return id.match(/[\\/]apps[\\/]web[\\/]src[\\/]modules[\\/]/)
            ? "app-modules"
            : undefined;
        },
      },
    },
  },
});
