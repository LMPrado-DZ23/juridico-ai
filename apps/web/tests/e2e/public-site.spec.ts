import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("ajuda indexa a URL limpa e exclui buscas do índice no HTML", async ({ request }) => {
  for (const [path, robots] of [
    ["/ajuda", "index, follow"],
    ["/ajuda?q=passkey", "noindex, follow"],
    ["/ajuda?q=123", "noindex, follow"],
    ["/ajuda?q=a&q=b", "noindex, follow"],
  ] as const) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<meta name="robots" content="${robots}"`);
    expect(html).toContain('rel="canonical" href="https://dz23juridico.com.br/ajuda"');
  }
});

test("endereço inexistente oferece ajuda pública sem expor a área interna", async ({ page }) => {
  test.setTimeout(120_000);
  const response = await page.goto("/pagina-inexistente-dz23");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Área interna" })).toHaveCount(0);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  await page.getByRole("searchbox", { name: "Buscar na ajuda" }).fill("passkey");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/\/ajuda\/?$/, { timeout: 90_000 });
  await expect(page.getByRole("status")).toContainText("resultado");
});

test("busca da página inexistente funciona sem JavaScript", async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    expect((await page.goto("/pagina-inexistente-dz23"))?.status()).toBe(404);
    await page.getByRole("searchbox", { name: "Buscar na ajuda" }).fill("passkey");
    await page.getByRole("button", { name: "Buscar" }).click();
    await expect(page).toHaveURL(/\/ajuda\?q=passkey/);
    await expect(page.getByRole("status")).toContainText("resultado");
  } finally {
    await context.close();
  }
});

for (const width of [390, 1440]) {
  test(`documentos institucionais preservam navegação e âncoras em ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/privacidade#preferencias");
    await expect(page.getByRole("heading", { name: "Política de Privacidade" })).toBeVisible();
    const preferences = page.locator("#preferencias");
    await expect(preferences).toBeAttached();
    await expect
      .poll(async () => {
        const heading = await preferences.boundingBox();
        const header = await page.getByRole("banner").boundingBox();
        return heading && header ? heading.y >= header.y + header.height : false;
      })
      .toBe(true);
    await page.goto("/termos");
    await expect(page.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
    const skip = page.getByRole("link", { name: "Pular para o conteúdo principal" });
    await skip.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#conteudo-principal")).toBeFocused();
  });

  test(`páginas públicas acessíveis em ${width}px`, async ({ page }, info) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/areas-juridicas",
      "/precos",
      "/ajuda",
      "/demo",
      "/piloto",
      "/privacidade",
      "/termos",
    ]) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        path,
      ).toBe(true);
      const results = await new AxeBuilder({ page }).analyze();
      await info.attach(`axe-${width}-${path.replaceAll("/", "-") || "home"}.json`, {
        body: JSON.stringify(results.violations),
        contentType: "application/json",
      });
      expect(results.violations, `violações Axe em ${path} a ${width}px`).toEqual([]);
    }
  });
}

test.describe("site público", () => {
  test.setTimeout(120_000);

  test("navega pela demonstração e exibe a marca separadamente", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
    await expect(showcase).toHaveAttribute("data-hydrated", "true", { timeout: 60_000 });
    const connections = showcase.locator("svg[data-showcase-ready]");
    await expect(connections).toHaveAttribute("data-showcase-ready", "true", { timeout: 15_000 });
    await expect(connections.locator("path.showcase-flow")).toHaveCount(4);
    await expect(page.getByText("Exemplo · caso sintético")).toBeVisible();
    await expect(showcase.getByRole("button", { name: "Pausar" })).toBeDisabled();
    await showcase.getByRole("tab", { name: "Evidências" }).click();
    await expect(showcase.getByRole("heading", { name: "Matriz de evidências" })).toBeVisible();
    await showcase.getByRole("button", { name: "Próxima" }).click();
    await expect(showcase.getByRole("heading", { name: "Sala de debate" })).toBeVisible();
    const photo = page.getByRole("banner").getByRole("img", { name: "DZ23 Jurídico.IA" });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  });

  test("apresenta proposta de valor e CTAs coerentes", async ({ page }, testInfo) => {
    await page.goto("/");

    await expect(page).toHaveTitle("DZ23 Jurídico.IA — Várias IAs argumentam. O advogado decide.");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "DZ23 Jurídico.IA — Várias IAs argumentam. O advogado decide.",
    );
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Várias IAs argumentam. O advogado decide.",
    );
    await expect(
      page.getByRole("link", { name: "Solicitar acesso ao piloto" }).first(),
    ).toHaveAttribute("href", "/piloto");
    await expect(page.getByRole("link", { name: "Ver demonstração" })).toHaveAttribute(
      "href",
      "/demo",
    );
    await expect(page.getByText("Testar Grátis")).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath("landing.png"), fullPage: true });
  });

  test("mantém páginas legais e navegação de planos acessíveis", async ({ page }) => {
    const legacyPlans = await page.context().newPage();
    try {
      await legacyPlans.goto("/planos");
      await expect(legacyPlans).toHaveURL(/\/precos\/?$/);
    } finally {
      await legacyPlans.close();
    }
    const legalRoutes = [
      { path: "/precos", heading: "Preços em definição" },
      { path: "/privacidade", heading: "Política de Privacidade" },
      { path: "/termos", heading: "Termos de Uso" },
    ];
    for (const legalRoute of legalRoutes) {
      const legalPage = await page.context().newPage();
      try {
        await legalPage.goto(legalRoute.path, { waitUntil: "commit" });
        await expect(legalPage.getByRole("heading", { level: 1 })).toContainText(
          legalRoute.heading,
        );
        if (legalRoute.path === "/precos") {
          await expect(legalPage.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            /\/precos$/,
          );
        }
        const accessibility = await new AxeBuilder({ page: legalPage }).analyze();
        expect(accessibility.violations, `violações Axe em ${legalRoute.path}`).toEqual([]);
      } finally {
        await legalPage.close();
      }
    }
  });

  test("publica o catálogo multiespecialidade com SEO e acessibilidade", async ({ page }) => {
    await page.goto("/areas-juridicas");

    await expect(page).toHaveTitle("Áreas jurídicas — DZ23 Jurídico.IA");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Uma plataforma para todo o setor jurídico.",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /Catálogo multiespecialidade.*piloto cível, consumo e JEC/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://dz23juridico.com.br/areas-juridicas",
    );
    await expect(page.getByText("Cível, consumo e JEC", { exact: true })).toBeVisible();
    await expect(page.getByText("Planejada", { exact: true }).first()).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("publica metadados sociais e posiciona o skip link antes da navegação", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      "/dz23-juridico-mark.png",
    );
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.json");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      "/dz23-pwa-180.png",
    );
    await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute(
      "content",
      "yes",
    );
    expect((await page.request.get("/dz23-pwa-180.png")).ok()).toBeTruthy();
    const iconResponse = await page.request.get("/dz23-juridico-mark.png");
    expect(iconResponse.ok()).toBeTruthy();
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /dz23-og\.png$/,
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      /dz23-og\.png$/,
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

  test("menu móvel anuncia seu estado, mantém foco e passa Axe aberto", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const menuButton = page.getByRole("button", { name: "Abrir menu" });
    await expect(menuButton).toHaveAttribute("aria-haspopup", "dialog");
    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: "Menu do site" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Fechar menu" })).toBeFocused();

    const menu = page.getByRole("navigation", { name: "Navegação principal móvel" });
    await expect(menu).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(menu.getByRole("link").first()).toBeFocused();

    const results = await new AxeBuilder({ page })
      .include('dialog[aria-label="Menu do site"]')
      .analyze();
    expect(results.violations).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menuButton).toHaveAttribute("aria-haspopup", "dialog");
    await expect(menuButton).toBeFocused();
  });

  test("permite rastrear rotas privadas para leitura do noindex", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.ok()).toBeTruthy();
    const body = await response.text();
    expect(body).not.toMatch(/^Disallow:\s*\S/m);
    expect(body).toContain("Sitemap: https://dz23juridico.com.br/sitemap.xml");
    for (const route of ["/auth/login", "/processos", "/configuracoes", "/rota-inexistente"]) {
      const privateResponse = await request.get(route);
      expect(privateResponse.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    }
  });

  test("marca rotas de acesso e configurações como não indexáveis", async ({ page }) => {
    for (const route of ["/auth/forgot-password", "/auth/register", "/configuracoes"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(new RegExp(`${route.replaceAll("/", "\\/")}/?$`));
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, nofollow",
      );
    }
  });

  test("convite sem validação server-side não cria conta", async ({ page }) => {
    let signupRequested = false;
    await page.route("**/auth/v1/signup**", async (route) => {
      signupRequested = true;
      await route.fulfill({ status: 500, body: "unexpected signup" });
    });
    await page.goto("/auth/register?token=synthetic-invite-token");
    await expect(page.getByRole("heading", { name: "Convite indisponível" })).toBeVisible();
    await expect(page.getByRole("status")).toContainText(/ainda não pode ser validado e consumido/);
    await expect(page.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    await expect(page.getByRole("button", { name: "Criar Minha Conta" })).toHaveCount(0);
    expect(signupRequested).toBe(false);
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
      // Use an isolated page per protected route so auth/onboarding timers from
      // one navigation cannot leave the next route in an indeterminate state.
      const routePage = await page.context().newPage();
      try {
        await routePage.goto(route);
        const skipTour = routePage.getByRole("button", { name: "Pular tour" });
        await skipTour.waitFor({ state: "visible", timeout: 2_000 }).catch(() => undefined);
        if (await skipTour.isVisible().catch(() => false)) {
          await skipTour.click();
        }
        await expect(routePage.getByRole("heading", { name: "Sessão necessária" })).toBeVisible({
          timeout: 15_000,
        });
        await expect(routePage.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
          "href",
          "/auth/login",
        );
      } finally {
        await routePage.close();
      }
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
