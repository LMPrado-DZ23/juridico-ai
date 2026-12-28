import { defineConfig, devices } from "@playwright/test";

const rawWebPort = process.env.E2E_WEB_PORT ?? "3000";
if (!/^[0-9]+$/.test(rawWebPort) || Number(rawWebPort) < 1 || Number(rawWebPort) > 65535) {
  throw new Error("E2E_WEB_PORT deve ser um número inteiro entre 1 e 65535.");
}
const webPort = String(Number(rawWebPort));

export default defineConfig({
  testDir: "./tests/e2e",
  // A única instância do servidor SSR local evita respostas cruzadas entre
  // projetos quando as rotas públicas são exercitadas em paralelo.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${webPort}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 5"] } },
  ],
  webServer:
    process.env.E2E_AUTHENTICATED === "1"
      ? [
          {
            command:
              "uv run --project ../api uvicorn dz23_api.main:app --host 127.0.0.1 --port 8010",
            url: "http://127.0.0.1:8010/health",
            reuseExistingServer: false,
            timeout: 240_000,
          },
          {
            command: `npm run dev -- --host 127.0.0.1 --port ${webPort} --strictPort`,
            url: `http://127.0.0.1:${webPort}`,
            reuseExistingServer: false,
            timeout: 240_000,
          },
        ]
      : process.env.E2E_START_SERVER === "1"
        ? {
            command: `npm run dev -- --host 127.0.0.1 --port ${webPort} --strictPort`,
            url: `http://127.0.0.1:${webPort}`,
            reuseExistingServer: !process.env.CI,
            timeout: 240_000,
          }
        : undefined,
});
