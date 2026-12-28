import { expect, test } from "@playwright/test";

test.skip(process.env.E2E_START_SERVER !== "1", "Requer servidor Vite local para o cenário W1.");

test("W1 — voltar pelo histórico revalida empresa antes de apresentar o cache", async ({
  page,
}) => {
  await page.route("**/w1-cache-harness*", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="pt-BR"><body>
      <button id="advance">Avançar tela</button>
      <button id="switch">Trocar empresa sintética</button>
      <output></output>
      <script type="module" src="/tests/e2e/w1-cache-browser-harness.ts"></script>
    </body></html>`,
    }),
  );
  await page.goto("/w1-cache-harness");
  await expect(page.locator("output")).toHaveText("Processos da empresa A");
  await page.getByRole("button", { name: "Avançar tela" }).click();
  await expect(page).toHaveURL(/tela=2/);
  await page.getByRole("button", { name: "Trocar empresa sintética" }).click();
  await page.evaluate(() => history.back());
  await expect(page.locator("output")).toHaveText("Processos da empresa B");
  await expect(page).not.toHaveURL(/tela=2/);
});
