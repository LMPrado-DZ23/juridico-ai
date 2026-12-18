import { spawn } from "node:child_process";

const port = process.env.PORT ?? "3000";
const url = `http://127.0.0.1:${port}/`;
// Lighthouse must measure the artifact produced by the production build. The
// Vite development server includes transformation/HMR overhead and produces a
// materially different performance profile from the deployable frontend.
// TanStack Start emits the SSR server through Nitro; `vite preview` only serves
// static Vite output and returns HTTP 500 for SSR routes in this application.
const server = spawn(process.execPath, [".output/server/index.mjs"], {
  env: { ...process.env, HOST: "127.0.0.1", PORT: port, NITRO_HOST: "127.0.0.1", NITRO_PORT: port },
  stdio: ["ignore", "pipe", "pipe"],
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
