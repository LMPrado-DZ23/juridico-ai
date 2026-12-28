import { expect, test } from "@playwright/test";

test.setTimeout(240_000);

test("PWA mantém somente recursos públicos no cache e usa fallback offline", async ({
  browser,
  baseURL,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Validação de service worker executada no Chromium.");
  const context = await browser.newContext({ baseURL, serviceWorkers: "allow" });
  try {
    const offlineAsset = await context.request.get("/offline", { maxRedirects: 0 });
    expect(offlineAsset.status()).toBe(200);
    expect(offlineAsset.headers()["content-type"]).toMatch(/^text\/html\b/i);
    expect(await offlineAsset.text()).toContain("Você está sem conexão");
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 120_000 });
    await page.evaluate(async () => {
      // O servidor de desenvolvimento não registra o worker automaticamente.
      await navigator.serviceWorker.register("/sw.js");
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Worker não ativou em 60 segundos.")), 60_000),
        ),
      ]);
    });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), undefined, {
      timeout: 60_000,
    });
    await page.evaluate(async () => {
      const headers = { Authorization: "Bearer synthetic-pwa-test" };
      await Promise.all([
        fetch("/api/pwa-private-probe", { headers, cache: "no-store" }),
        fetch("/offline.html?private-probe=synthetic", { headers, cache: "no-store" }),
      ]);
    });
    const cachePaths = await page.evaluate(async () => {
      const names = (await caches.keys()).filter((name) =>
        name.startsWith("dz23-juridico-public-"),
      );
      const keys = await Promise.all(names.map(async (name) => (await caches.open(name)).keys()));
      return keys
        .flat()
        .map((request) => new URL(request.url).pathname)
        .sort();
    });
    expect(cachePaths).toEqual(["/dz23-juridico-mark.png", "/manifest.json", "/offline"]);
    await context.setOffline(true);
    await page.goto("/processos", { waitUntil: "domcontentloaded", timeout: 120_000 });
    await expect(page.getByRole("heading", { name: /offline|sem conexão/i })).toBeVisible();
  } finally {
    await context.close();
  }
});
