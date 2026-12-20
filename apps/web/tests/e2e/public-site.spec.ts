import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("site público", () => {
  test.setTimeout(60_000);

  test("apresenta proposta de valor e CTAs coerentes", async ({ page }, testInfo) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/DZ23 Jurídico\.IA/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Inteligência jurídica para decisões fundamentadas.",
    );
    await expect(
      page.getByRole("link", { name: /Solicitar demonstração/ }).first(),
    ).toHaveAttribute("href", "/auth/register");
    await expect(page.getByText("Sob consulta").first()).toBeVisible();
    await expect(page.getByText("Testar Grátis")).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath("landing.png"), fullPage: true });
  });

  test("mantém páginas legais e navegação de planos acessíveis", async ({ page }) => {
    await page.goto("/planos");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Planos e disponibilidade");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/planos$/);

    await page.goto("/privacidade");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Política de Privacidade");

    await page.goto("/termos");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Termos de Uso");
  });

  test("publica metadados sociais e posiciona o skip link antes da navegação", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /og-image\.svg$/,
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      /og-image\.svg$/,
    );
    const firstFocusableText = await page
      .locator("a,button,input,select,textarea")
      .evaluateAll((elements) => {
        const visible = elements.filter((element) => {
          const style = window.getComputedStyle(element);
          return style.display !== "none" && style.visibility !== "hidden";
        });
        return visible[0]?.textContent?.trim() ?? "";
      });
    expect(firstFocusableText).toContain("Pular para o conteúdo principal");
  });

  test("permite alcançar o conteúdo principal por teclado", async ({ page }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: "Pular para o conteúdo principal" });
    // WebKit does not advance Tab from body consistently in this headless
    // environment. Focus the same keyboard target explicitly, then verify its
    // activation with a real keyboard event and the resulting main focus.
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#conteudo-principal")).toBeFocused();
  });

  test("bloqueia superfícies internas no robots.txt", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.ok()).toBeTruthy();
    const body = await response.text();
    expect(body).toContain("Disallow: /aprovacoes");
    expect(body).toContain("Disallow: /auditoria");
  });

  test("não renderiza a área do piloto sem sessão autenticada", async ({ page }) => {
    await page.goto("/processos");
    await page.getByRole("button", { name: "Pular tour" }).click({ timeout: 10_000 });
    await expect(page.getByRole("heading", { name: "Sessão necessária" })).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    await expect(page.getByRole("heading", { name: "Processos" })).toHaveCount(0);
  });

  test("mantém todas as telas do piloto fechadas sem sessão", async ({ page }) => {
    const protectedPilotRoutes = [
      "/processos",
      "/processos/00000000-0000-4000-8000-000000000001",
      "/documentos",
      "/debate",
      "/pecas-juridicas",
      "/aprovacoes",
      "/auditoria",
      "/configuracoes",
      "/configuracoes/mcp",
    ];

    for (const route of protectedPilotRoutes) {
      await page.goto(route);
      const skipTour = page.getByRole("button", { name: "Pular tour" });
      if (await skipTour.isVisible().catch(() => false)) {
        await skipTour.click();
      }
      await expect(page.getByRole("heading", { name: "Sessão necessária" })).toBeVisible({
        timeout: 10_000,
      });
      await expect(page.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
        "href",
        "/auth/login",
      );
    }
  });

  test("não apresenta violações axe na home", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("não produz erro de runtime nem overflow horizontal na home", async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
    }));

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 1);
  });
});
