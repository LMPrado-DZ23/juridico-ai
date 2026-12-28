import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("site público", () => {
  test.setTimeout(60_000);
  test.beforeEach(async ({ page }) => {
    // Estes testes verificam o site e as barreiras de acesso, sem sobrepor o aviso de cookies.
    await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
  });

  test("exibe os exemplos da plataforma e navega à demonstração pública", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const showcase = page.getByRole("region", { name: "Funcionalidades da plataforma" });
    for (const name of [
      "Autos organizados",
      "Matriz de evidências",
      "Sala de debate",
      "Revisão de minutas",
      "Registro de governança",
    ]) {
      await expect(showcase.getByRole("heading", { name })).toBeVisible();
    }
    await expect(showcase.getByRole("tab")).toHaveCount(0);
    const demo = page.getByRole("link", { name: "Ver demonstração" });
    await expect(demo).toHaveAttribute("href", "/demo");
    await demo.click();
    await expect(page.getByRole("heading", { name: "Demonstração ilustrativa" })).toBeVisible();
    await expect(page.getByText(/Caso sintético de demonstração/)).toBeVisible();
    await page.locator("summary").filter({ hasText: "Crítico" }).click();
    await expect(page.getByText(/Falta confirmar a origem de um registro/)).toBeVisible();
  });

  test("apresenta proposta de valor e CTAs coerentes", async ({ page }, testInfo) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/DZ23 Jurídico\.IA/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Inteligência jurídica para decisões fundamentadas.",
    );
    await expect(
      page.getByRole("link", { name: "Solicitar acesso ao piloto" }).first(),
    ).toHaveAttribute("href", "/piloto");
    await expect(
      page.getByRole("heading", { name: "O que está disponível e o que está planejado" }),
    ).toBeVisible();
    await expect(page.getByText("Testar Grátis")).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath("landing.png"), fullPage: true });
    let navigation = page.getByRole("navigation", { name: "Navegação principal", exact: true });
    if (!(await navigation.isVisible())) {
      const menuButton = page.getByRole("button", { name: "Abrir menu" });
      await expect(async () => {
        if (!(await page.getByRole("dialog", { name: "Menu do site" }).isVisible()))
          await menuButton.click();
        await expect(page.getByRole("dialog", { name: "Menu do site" })).toBeVisible({
          timeout: 1000,
        });
      }).toPass({ timeout: 20000 });
      navigation = page.getByRole("navigation", { name: "Navegação principal móvel" });
    }
    await navigation.getByRole("link", { name: "Preços", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Preços em definição" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver condições do piloto" })).toHaveAttribute(
      "href",
      "/piloto",
    );
  });

  test("mantém páginas legais e navegação de planos acessíveis", async ({ page }) => {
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
    const iconResponse = await page.request.get("/dz23-juridico-mark.png");
    expect(iconResponse.ok()).toBeTruthy();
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

  test("menu móvel anuncia seu estado, mantém foco e passa Axe aberto", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const menuButton = page.getByRole("button", { name: "Abrir menu" });
    const dialog = page.getByRole("dialog", { name: "Menu do site" });
    await expect(dialog).toBeHidden();
    await expect(menuButton).toHaveAttribute("aria-haspopup", "dialog");
    // O HTML SSR pode estar visível antes de os eventos React estarem ligados.
    await expect(async () => {
      if (!(await dialog.isVisible())) await menuButton.click();
      await expect(dialog).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
    await expect(dialog).toBeVisible();

    const menu = page.getByRole("navigation", { name: "Navegação principal móvel" });
    await expect(menu).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Fechar menu" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(menu.getByRole("link").first()).toBeFocused();

    const results = await new AxeBuilder({ page })
      .include('dialog[aria-label="Menu do site"]')
      .analyze();
    expect(results.violations).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("bloqueia superfícies internas no robots.txt", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.ok()).toBeTruthy();
    const body = await response.text();
    expect(body).toContain("Disallow: /aprovacoes");
    expect(body).toContain("Disallow: /auditoria");
    expect(body).toContain("Disallow: /auth");
    expect(body).toContain("Disallow: /configuracoes");
  });

  test("marca rotas de acesso e configurações como não indexáveis", async ({ page }) => {
    for (const route of ["/auth/forgot-password", "/auth/register", "/configuracoes"]) {
      await page.goto(route);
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
    await page.goto("/auth/register?token=synthetic-invite-token", {
      waitUntil: "domcontentloaded",
    });
    const heading = page.getByRole("heading", { name: "Convite indisponível" });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused({ timeout: 30_000 });
    await expect(
      page.getByRole("status").filter({ hasText: /Este convite ainda não pode ser validado/ }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Criar Minha Conta" })).toHaveCount(0);
    await expect(page.getByLabel("E-mail")).toHaveCount(0);
    await expect(page.getByText("synthetic-invite-token")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    expect(signupRequested).toBe(false);
  });

  test("não renderiza a área do piloto sem sessão autenticada", async ({ page }) => {
    await page.goto("/processos", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Sessão necessária" })).toBeVisible({
      timeout: 45_000,
    });
    await expect(page.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    await expect(page.getByText(/Entre com uma identidade autorizada/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Processos" })).toHaveCount(0);
  });

  test("mantém todas as telas do piloto fechadas sem sessão", async ({ page }) => {
    test.setTimeout(480_000);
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
      // Cada navegação começa sem estado de interface da rota anterior.
      const routePage = await page.context().newPage();
      try {
        await routePage.goto(route, { waitUntil: "domcontentloaded" });
        await expect(routePage.getByRole("heading", { name: "Sessão necessária" })).toBeVisible({
          timeout: 45_000,
        });
        await expect(routePage.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
          "href",
          "/auth/login",
        );
        await expect(routePage.getByText(/Entre com uma identidade autorizada/)).toBeVisible();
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
