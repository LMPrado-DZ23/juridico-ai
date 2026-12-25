import { expect, test } from "@playwright/test";

test.setTimeout(120_000);

async function waitForShowcase(page: import("@playwright/test").Page) {
  await expect(page.getByRole("region", { name: "Funcionalidades da plataforma" })).toHaveAttribute(
    "data-hydrated",
    "true",
    { timeout: 60_000 },
  );
}

for (const width of [360, 390, 768, 1280, 1440]) {
  test(`home pública em ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await waitForShowcase(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Inteligência jurídica");
    await expect(page.getByText("Exemplo · caso sintético")).toBeVisible();
    await expect(page.getByRole("heading", { name: "O problema" })).toBeVisible();
    const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
    await showcase.getByRole("button", { name: "Pausar" }).click();
    for (const [tab, heading] of [
      ["Autos", "Autos organizados"],
      ["Evidências", "Matriz de evidências"],
      ["Debate", "Sala de debate"],
      ["Minutas", "Revisão de minutas"],
      ["Governança", "Registro de governança"],
    ]) {
      await showcase.getByRole("tab", { name: tab }).click();
      await expect(showcase.getByRole("heading", { name: heading })).toBeVisible();
    }
    await showcase.getByRole("button", { name: "Retomar" }).click();
    if (width >= 1024) {
      await expect(showcase.locator("svg[data-showcase-ready]")).toHaveAttribute(
        "data-showcase-ready",
        "true",
      );
      await expect(showcase.locator("path.showcase-flow")).toHaveCount(4);
    }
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
  await waitForShowcase(page);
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

test("carrossel respeita movimento reduzido e mantém navegação manual", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForShowcase(page);
  const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
  await expect(showcase.getByRole("button", { name: "Pausar" })).toBeDisabled();
  await showcase.getByRole("button", { name: "Próxima" }).click();
  await expect(showcase.getByRole("heading", { name: "Matriz de evidências" })).toBeVisible();
  await showcase.getByRole("tab", { name: "Evidências" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(showcase.getByRole("heading", { name: "Sala de debate" })).toBeVisible();
  if (await showcase.locator("path.showcase-flow").first().isVisible()) {
    await expect(showcase.locator("path.showcase-flow").first()).toHaveCSS(
      "animation-name",
      "none",
    );
  }
});
