import { spawn } from "node:child_process";
import { resolve } from "node:path";

// Keep the preview isolated from the common Vite development port. A pre-
// existing server must never satisfy LHCI's readiness check by accident.
const port = process.env.LHCI_PORT ?? "43173";
const url = `http://127.0.0.1:${port}/`;
// Lighthouse must measure the artifact produced by the production build. The
// Vite development server includes transformation/HMR overhead and produces a
// materially different performance profile from the deployable frontend.
// This build uses Nitro's Cloudflare preset, so Wrangler is the supported local
// runtime for the generated SSR artifact (see `.output/nitro.json`).
const wranglerCli = resolve(import.meta.dirname, "../../../node_modules/wrangler/bin/wrangler.js");
const server = spawn(
  process.execPath,
  [
    wranglerCli,
    "--cwd",
    ".output",
    "dev",
    "--local",
    "--ip",
    "127.0.0.1",
    "--port",
    port,
  ],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let spawnFailed = false;

server.on("error", (error) => {
  spawnFailed = true;
  console.error(`Could not start Wrangler: ${error.message}`);
});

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
  if (spawnFailed || server.exitCode !== null) {
    console.error("Lighthouse server process exited before becoming healthy");
    process.exit(1);
  }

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
