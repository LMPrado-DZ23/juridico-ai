import { expect, test } from "@playwright/test";

test("privacidade está disponível sem sobrepor a página inicial", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/precos", { waitUntil: "domcontentloaded" });
    const link = page.getByRole("link", { name: "Preferências de privacidade" });
    await expect(link).toHaveAttribute("href", "/privacidade#preferencias");
    await expect(page.getByRole("link", { name: "Privacidade", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await link.click();
    await expect(page).toHaveURL(/\/privacidade\/?#preferencias$/);
    await expect(page.locator("#preferencias")).toBeVisible();
  } finally {
    await context.close();
  }
});

test("preferências explicam a ausência de cookies analíticos e podem ser fechadas", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const trigger = page.getByRole("link", { name: "Preferências de privacidade" });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toHaveAttribute("data-enhanced", "true", { timeout: 60_000 });
  await trigger.click();
  const notice = page.getByRole("dialog", { name: "Preferências de privacidade" });
  await expect(notice).toBeVisible();
  await expect(notice.getByText(/cookies analíticos não estão ativos/i)).toBeVisible();
  await expect(notice.getByRole("link", { name: "Política de Privacidade" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(notice.getByRole("button", { name: "Fechar" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(notice.getByRole("link", { name: "Política de Privacidade" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(notice).toBeHidden();
  await expect(trigger).toBeFocused();
});
