import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("site apresenta instalação do aplicativo web e instruções", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "DZ23 no seu celular" });
  await expect(section).toBeVisible();
  await expect(section.getByText("Prévia ilustrativa · celular")).toBeVisible();
  const help = section.getByRole("button", { name: "Como instalar" });
  await help.click();
  await expect(section.getByRole("region", { name: "Instruções de instalação" })).toContainText(
    "Safari",
  );
  await help.click();
  await expect(section.getByRole("region", { name: "Instruções de instalação" })).toBeHidden();
});

test("instalação PWA preserva reflow e acessibilidade em telas estreitas", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/");
  const section = page.getByRole("region", { name: "DZ23 no seu celular" });
  await section.getByRole("button", { name: "Como instalar" }).click();
  const size = await section.evaluate((element) => ({
    client: element.clientWidth,
    scroll: element.scrollWidth,
  }));
  expect(size.scroll).toBeLessThanOrEqual(size.client);
  const results = await new AxeBuilder({ page })
    .include('[aria-labelledby="install-title"]')
    .analyze();
  expect(results.violations).toEqual([]);
});

test.setTimeout(120_000);

test("grade estática oferece cinco âncoras e preserva a demonstração", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const nav = page.getByRole("navigation", { name: "Atalhos das funcionalidades" });
  for (const [name, slug] of [
    ["Autos", "autos"],
    ["Evidências", "evidencias"],
    ["Debate", "debate"],
    ["Minutas", "minutas"],
    ["Governança", "governanca"],
  ]) {
    const link = nav.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", `#plataforma-${slug}`);
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`#plataforma-${slug}$`));
    await expect(page.locator(`#plataforma-${slug}`).getByRole("heading", { name })).toBeVisible();
  }
  const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
  await expect(showcase).toBeVisible();
  await expect(showcase).toHaveAttribute("data-hydrated", "true", { timeout: 60_000 });
});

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
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await waitForShowcase(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Várias IAs argumentam. O advogado decide.",
    );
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
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await waitForShowcase(page);
  const trigger = page.getByRole("button", { name: "Abrir menu" });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  const menuId = await trigger.getAttribute("aria-controls");
  expect(menuId).toBeTruthy();
  await trigger.focus();
  await trigger.press("Enter");
  const menu = page.getByRole("dialog", { name: "Menu do site" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("id", menuId!);
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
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
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForShowcase(page);
  const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
  await expect(showcase.getByRole("button", { name: "Pausar" })).toBeDisabled();
  await showcase.getByRole("button", { name: "Próxima" }).click();
  await expect(showcase.getByRole("heading", { name: "Matriz de evidências" })).toBeVisible();
  await showcase.getByRole("tab", { name: "Evidências" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(showcase.getByRole("heading", { name: "Sala de debate" })).toBeVisible();
  await page.clock.fastForward(6500);
  await expect(showcase.getByRole("heading", { name: "Sala de debate" })).toBeVisible();
  if (await showcase.locator("path.showcase-flow").first().isVisible()) {
    await expect(showcase.locator("path.showcase-flow").first()).toHaveCSS(
      "animation-name",
      "none",
    );
  }
});

test("foco interrompe a rotação até retomada explícita", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForShowcase(page);
  const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
  await showcase.getByRole("tab", { name: "Autos" }).focus();
  await expect(showcase).toHaveAttribute("data-playing", "false");
  await page.getByRole("heading", { name: "Como funciona" }).click();
  await expect(showcase).toHaveAttribute("data-playing", "false");
  await showcase.getByRole("button", { name: "Retomar" }).focus();
  await page.keyboard.press("Enter");
  await expect(showcase).toHaveAttribute("data-playing", "true");
});

test("controle de reprodução funciona com ponteiro após receber foco", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForShowcase(page);
  const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
  await showcase.getByRole("button", { name: "Pausar" }).click();
  await expect(showcase).toHaveAttribute("data-playing", "false");
  await showcase.getByRole("button", { name: "Retomar" }).click();
  await expect(showcase).toHaveAttribute("data-playing", "true");
  await page.mouse.move(0, 0);
  await expect(showcase).toHaveAttribute("data-flow-playing", "true");
});

test("linhas do carrossel pausam durante a interação", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForShowcase(page);
  const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
  const line = showcase.locator("path.showcase-flow").first();
  if ((page.viewportSize()?.width ?? 0) < 1024) test.skip(true, "Conexões visíveis em desktop");
  await expect(line).toBeVisible();
  await showcase.hover();
  await expect(line).toHaveCSS("animation-play-state", "paused");
  await page.mouse.move(0, 0);
  await expect(line).toHaveCSS("animation-play-state", "running");
});

test("prepara pedido de piloto sem enviar dados automaticamente", async ({ page }) => {
  await page.goto("/piloto");
  await page.getByRole("button", { name: "Preparar mensagem" }).click();
  await expect(
    page.getByRole("link", { name: "Abrir WhatsApp para revisar e enviar" }),
  ).toHaveCount(0);
  await expect(page).toHaveURL(/\/piloto\/?$/);
  await page.getByLabel("Nome", { exact: true }).fill("Ana Exemplo");
  await page.getByLabel("Escritório", { exact: true }).fill("Escritório Exemplo");
  await page.getByLabel("E-mail profissional").fill("ana@example.test");
  await page.getByLabel("Área de atuação").selectOption({ label: "Cível" });
  await page.getByLabel("Tamanho do escritório").selectOption({ label: "Individual" });
  await page.getByRole("checkbox", { name: /concordo em compartilhar/i }).check();
  await page.getByRole("button", { name: "Preparar mensagem" }).click();
  const link = page.getByRole("link", { name: "Abrir WhatsApp para revisar e enviar" });
  const href = await link.getAttribute("href");
  expect(href).toContain("https://wa.me/5561981003000");
  const message = new URL(href!).searchParams.get("text");
  for (const value of [
    "página /piloto",
    "Ana Exemplo",
    "Escritório Exemplo",
    "ana@example.test",
    "Cível",
    "Individual",
  ]) {
    expect(message).toContain(value);
  }
  await expect(page.getByRole("status")).toContainText("Mensagem preparada");
  await expect(page).toHaveURL(/\/piloto\/?$/);
  await page.getByLabel("Nome", { exact: true }).fill("Outra pessoa");
  await expect(link).toHaveCount(0);
});

test("fecha o menu móvel ao ampliar e devolve foco à navegação desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await waitForShowcase(page);
  await page.getByRole("button", { name: "Abrir menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Menu do site" });
  await expect(dialog).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(dialog).toBeHidden();
  const desktop = page.getByRole("navigation", { name: "Navegação principal", exact: true });
  await expect(desktop.getByRole("link", { name: "Plataforma" })).toBeFocused();
});

test("preserva foco visível no shell público ao ampliar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ajuda");
  await page.getByRole("button", { name: "Abrir menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Menu do site" });
  await page
    .getByRole("navigation", { name: "Navegação principal móvel" })
    .getByRole("link", { name: "Ajuda" })
    .focus();
  await expect(
    page
      .getByRole("navigation", { name: "Navegação principal móvel" })
      .getByRole("link", { name: "Ajuda" }),
  ).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(
    page
      .getByRole("navigation", { name: "Navegação principal", exact: true })
      .getByRole("link", { name: "Plataforma" }),
  ).toBeFocused();
  await expect(dialog).toBeHidden();
});
