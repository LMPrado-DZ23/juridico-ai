import { expect, test } from "@playwright/test";

test("planos encaminham às condições públicas do piloto", async ({ page }) => {
  await page.goto("/planos");
  await expect(page.getByRole("heading", { name: "Planos e disponibilidade" })).toBeVisible();
  await expect(page.getByText("Sob consulta")).toBeVisible();
  const link = page.getByRole("link", { name: "Ver condições do piloto" });
  await expect(link).toHaveAttribute("href", "/piloto");
  await link.click();
  await expect(page).toHaveURL(/\/piloto$/);
});

test("navegação pública móvel permite acesso por teclado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/precos");
  const menu = page.locator("header summary", { hasText: "Menu" });
  await expect(menu).toBeVisible();
  await menu.focus();
  await menu.press("Enter");
  const nav = page.getByRole("navigation", { name: "Navegação pública móvel" });
  await expect(nav).toBeVisible();
  await nav.getByRole("link", { name: "Planos" }).click();
  await expect(page).toHaveURL(/\/planos$/);
});

for (const path of ["/privacidade", "/termos"]) {
  test(`página legal ${path} mantém navegação pública`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Empresa e legal" })).toBeVisible();
    await expect(page.getByRole("main")).toHaveCount(1);
  });
}
