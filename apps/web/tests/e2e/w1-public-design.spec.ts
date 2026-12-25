import { expect, test } from "@playwright/test";

for (const width of [360, 390, 768, 1280, 1440]) {
  test(`home pública em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Inteligência jurídica");
    await expect(page.getByText("Exemplo · caso sintético")).toBeVisible();
    await expect(page.getByRole("heading", { name: "O problema" })).toBeVisible();
    const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
    for (const heading of [
      "Autos organizados",
      "Matriz de evidências",
      "Sala de debate",
      "Revisão de minutas",
      "Registro de governança",
    ]) {
      await expect(showcase.getByRole("heading", { name: heading })).toBeVisible();
    }
    await expect(showcase.getByRole("tab")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Como funciona" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Perguntas frequentes" })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.screenshot({ path: info.outputPath(`home-${width}.png`), fullPage: true });
  });
}

test("menu móvel e perguntas funcionam por teclado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForLoadState("networkidle");
  const trigger = page.getByRole("button", { name: "Abrir menu" });
  await trigger.focus();
  await trigger.press("Enter");
  await expect(page.getByRole("dialog", { name: "Menu do site" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  const question = page.locator("#perguntas summary").first();
  await question.focus();
  await question.press("Enter");
  await expect(page.locator("#perguntas details").first()).toHaveAttribute("open", "");
});

for (const route of ["/precos", "/ajuda", "/demo", "/piloto"]) {
  test(`rota pública ${route}`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}
