import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const port = process.env.PORT ?? "3000";
const url = `http://127.0.0.1:${port}/`;
const wranglerEntrypoint = fileURLToPath(
  new URL("../../../node_modules/wrangler/bin/wrangler.js", import.meta.url),
);
// Lighthouse must measure the artifact produced by the production build. The
// Vite development server includes transformation/HMR overhead and produces a
// materially different performance profile from the deployable frontend.
// This build uses Nitro's Cloudflare preset, so Wrangler is the supported local
// runtime for the generated SSR artifact (see `.output/nitro.json`).
const server = spawn(
  process.execPath,
  [wranglerEntrypoint, "--cwd", ".output", "dev", "--local", "--ip", "127.0.0.1", "--port", port],
  {
    stdio: ["ignore", "pipe", "pipe"],
  },
);

server.stdout.on("data", (chunk) => process.stdout.write(`[vite] ${chunk}`));
server.stderr.on("data", (chunk) => process.stderr.write(`[vite] ${chunk}`));

const shutdown = () => {
  if (!server.killed) server.kill("SIGTERM");
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
process.on("exit", shutdown);

const deadline = Date.now() + 120_000;
let response;
while (Date.now() < deadline) {
  try {
    response = await fetch(url, { redirect: "manual" });
    if (response.status >= 200 && response.status < 400) {
      console.log("LHCI_READY");
      break;
    }
  } catch {
    // Vite is still starting or compiling the SSR entrypoint.
  }
  await new Promise((resolve) => setTimeout(resolve, 500));
}

if (!response || response.status < 200 || response.status >= 400) {
  console.error(`Lighthouse server did not become healthy at ${url}`);
  shutdown();
  process.exit(1);
}

await new Promise((resolve) => server.once("exit", resolve));
