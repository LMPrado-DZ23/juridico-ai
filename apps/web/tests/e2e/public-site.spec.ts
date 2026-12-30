import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const indexablePublicRoutes = JSON.parse(
  readFileSync(new URL("../../public-routes.json", import.meta.url), "utf8"),
).indexable as string[];

test.describe("site público", () => {
  test.setTimeout(60_000);

  test("apresenta proposta de valor e CTAs coerentes", async ({ page }, testInfo) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/DZ23 Jurídico\.IA/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Várias IAs argumentam. O advogado decide.",
    );
    await expect(
      page.getByRole("link", { name: /Solicitar acesso ao piloto/ }).first(),
    ).toHaveAttribute("href", "/piloto");
    await expect(page.getByText("Sob consulta").first()).toBeVisible();
    await expect(page.getByText("Testar Grátis")).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath("landing.png"), fullPage: true });
  });

  test("explica o fluxo, Sofia IA, áreas e limites sem prometer integrações", async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    for (const id of [
      "como-funciona",
      "debate",
      "sofia",
      "governanca",
      "areas-juridicas",
      "perguntas",
      "acesso-mobile",
      "piloto",
    ]) {
      await expect(page.locator(`#${id}`), `âncora #${id}`).toHaveCount(1);
    }
    await expect(
      page.getByRole("heading", { name: "Sofia IA, com revisão humana." }),
    ).toBeVisible();
    await expect(page.getByText("Exemplo de apoio à revisão")).toBeVisible();
    await expect(
      page.getByText("Padrão de integração: MCP Universal · aguardando conexão ao backend."),
    ).toBeVisible();
    await expect(page.getByText("Piloto validado")).toHaveCount(0);
    await expect(page.getByText("Área do piloto").first()).toBeVisible();
    await expect(
      page.locator('#perguntas button[aria-controls^="pergunta-resposta-"]'),
    ).toHaveCount(8);

    const brokenAnchors = await page
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .map((link) => (link as HTMLAnchorElement).getAttribute("href"))
          .filter((href) => href && !document.querySelector(href)),
      );
    expect(brokenAnchors).toEqual([]);

    await expect(page.locator("#perguntas")).toHaveAttribute("aria-busy", "false");
    await expect(page.locator("#perguntas [inert]")).toHaveCount(0);
    const firstQuestion = page.getByRole("button", { name: "O DZ23 já está disponível para uso?" });
    await firstQuestion.scrollIntoViewIfNeeded();
    await page.evaluate(async () => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    });
    await firstQuestion.press("Enter");
    await expect(firstQuestion).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.locator(`#${await firstQuestion.getAttribute("aria-controls")}`),
    ).toBeVisible();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
  });

  test("carrossel do espaço de trabalho troca módulos por abas, teclado e controles", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const tablist = page.getByRole("tablist", { name: "Partes do espaço de trabalho" });
    const autos = tablist.getByRole("tab", { name: "Autos e documentos" });
    const debate = tablist.getByRole("tab", { name: "Debate multi-IA" });
    const panel = page.getByRole("tabpanel", { name: "Debate multi-IA" });
    const pause = page.getByRole("button", { name: "Pausar apresentação automática" });

    await tablist.scrollIntoViewIfNeeded();
    await expect(autos).toBeVisible();
    await pause.click();
    await expect(
      page.getByRole("button", { name: "Retomar apresentação automática" }),
    ).toBeVisible();
    await expect(autos).toHaveAttribute("aria-selected", "true");
    await debate.click();
    await expect(debate).toHaveAttribute("aria-selected", "true");
    await expect(panel).toContainText("Estratégias examinadas por perspectivas distintas.");

    await debate.press("ArrowRight");
    await expect(tablist.getByRole("tab", { name: "Minutas e aprovação" })).toBeFocused();
    await expect(tablist.getByRole("tab", { name: "Minutas e aprovação" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await page.getByRole("button", { name: "Ver próxima etapa" }).click();
    await expect(page.getByRole("tabpanel", { name: "Governança" })).toContainText(
      "Acesso e decisões seguem controles explícitos.",
    );

    await page.getByRole("button", { name: "Retomar apresentação automática" }).click();
    await expect(
      page.getByRole("button", { name: "Pausar apresentação automática" }),
    ).toBeVisible();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.evaluate(() => {
      const section = document.querySelector("#como-funciona");
      if (!section) return;
      const rect = section.getBoundingClientRect();
      window.scrollBy(0, rect.bottom - window.innerHeight + 80);
    });
    await page.mouse.move(10, (await page.evaluate(() => window.innerHeight)) - 10);
    await expect(page.locator("#como-funciona")).toHaveAttribute("data-autoplay-state", "running");
    await expect
      .poll(() => tablist.locator('[aria-selected="true"]').getAttribute("id"), { timeout: 15_000 })
      .not.toBe("showcase-tab-governanca");

    const axe = await new AxeBuilder({ page }).include("#como-funciona").analyze();
    expect(axe.violations).toEqual([]);
  });

  test("acesso mobile informa instalação do navegador e Sofia orienta sem simular backend", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("dz23_cookie_consent_v1", "rejected"));
    await page.goto("/");
    const mobile = page.locator("#acesso-mobile");
    await expect(mobile.getByRole("heading", { name: "DZ23 no seu celular." })).toBeVisible();
    await expect(mobile.getByText(/Não há aplicativos DZ23 publicados/)).toBeVisible();
    await expect(mobile.getByText("Google Play · não publicado")).toBeVisible();
    await expect(mobile.getByText("App Store · não publicado")).toBeVisible();
    await expect(mobile.getByRole("button", { name: /Adicionar à tela inicial/ })).toBeVisible();

    await expect(page.getByRole("button", { name: "Abrir ajuda da Sofia" })).toBeVisible();
  });

  test("prioriza o texto do hero e mantém o aviso de cookies compacto em celular", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.clear());
    await page.goto("/");

    const heroImage = page.locator("picture img");
    await expect(heroImage).toHaveAttribute("fetchpriority", "low");
    await expect(page.locator('link[rel="preload"][as="image"][href*="hero-office"]')).toHaveCount(
      0,
    );
    await expect
      .poll(() => heroImage.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);

    const banner = page.getByRole("complementary", { name: "Aviso de cookies" });
    const reject = banner.getByRole("button", { name: "Rejeitar", exact: true });
    const accept = banner.getByRole("button", { name: "Aceitar", exact: true });
    await expect(banner).toBeVisible({ timeout: 15_000 });
    await expect(reject).toHaveCSS("min-height", "44px");
    await expect(accept).toHaveCSS("min-height", "44px");
    const [rejectBox, acceptBox] = await Promise.all([reject.boundingBox(), accept.boundingBox()]);
    expect(rejectBox?.width).toBe(acceptBox?.width);
    await expect(banner).toContainText("Só cookies essenciais. Privacidade.");
    const bannerResults = await new AxeBuilder({ page })
      .include('aside[aria-label="Aviso de cookies"]')
      .analyze();
    expect(bannerResults.violations).toEqual([]);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await reject.click();
    await expect(banner).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("dz23_cookie_consent_v1")))
      .toBe("rejected");
  });

  test("mantém o wordmark oficial nas páginas públicas e de acesso", async ({ page }) => {
    const routes = ["/", "/planos"];

    for (const route of routes) {
      await page.goto(route, { waitUntil: "commit" });
      const logo = page.locator('img[src="/dz23-juridico-logo.webp"]').first();
      await expect(logo, `wordmark oficial em ${route}`).toBeVisible();
      await expect(logo).toHaveAttribute("alt", "DZ23 Jurídico.IA");
    }

    await page.goto("/", { waitUntil: "commit" });
    await expect(
      page.locator(
        'footer a[aria-label="DZ23 Jurídico.IA — início"] img[src="/dz23-juridico-mark-160.webp"]',
      ),
    ).toHaveCount(1);
  });

  test("rotas de acesso não geram 500 quando a autenticação não está configurada", async ({
    page,
  }) => {
    for (const route of ["/auth/login", "/auth/register"]) {
      const response = await page.goto(route, { waitUntil: "commit" });
      expect(response?.status(), `status HTTP em ${route}`).not.toBe(500);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const unavailable = page
        .getByRole("status")
        .getByText("Indisponível até homologação da integração.");
      if (await unavailable.isVisible().catch(() => false)) {
        await expect(
          page.getByRole("button", { name: /Acessar Sistema|Criar Minha Conta/ }),
        ).toBeDisabled();
      }
    }
  });

  test("404 mantém a marca, filtra páginas úteis e passa Axe", async ({ page }) => {
    await page.goto("/rota-inexistente-para-teste", { waitUntil: "networkidle" });

    await expect(page).toHaveTitle("404 — Página não encontrada | DZ23 Jurídico.IA");
    await expect(page.getByRole("heading", { name: "Não encontramos esta página." })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Páginas úteis" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Menu principal" })).toHaveCount(0);

    const search = page.getByRole("searchbox", { name: "Buscar páginas do DZ23" });
    await search.fill("áreas jurídicas");
    await expect(page.getByRole("link", { name: "Áreas jurídicas" })).toHaveAttribute(
      "href",
      "/areas-juridicas",
    );
    await search.fill("termo que não existe");
    await expect(page.getByText("Nenhuma página encontrada. Tente outro termo.")).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("mantém páginas legais e navegação de planos acessíveis", async ({ page }) => {
    const legalRoutes = [
      { path: "/planos", heading: "Planos e disponibilidade" },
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
        if (legalRoute.path === "/planos") {
          await expect(legalPage.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            /\/planos$/,
          );
        }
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
      "https://www.dz23juridico.com.br/areas-juridicas",
    );
    await expect(page.getByText("Cível, consumo e JEC", { exact: true })).toBeVisible();
    await expect(page.getByText("Planejada", { exact: true }).first()).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("sitemap público e acessibilidade das rotas indexáveis", async ({ page }) => {
    test.setTimeout(120_000);
    const sitemapResponse = await page.request.get("/sitemap.xml");
    expect(sitemapResponse.ok()).toBeTruthy();
    const sitemap = await sitemapResponse.text();
    const sitemapRoutes = [
      ...sitemap.matchAll(/<loc>https:\/\/www\.dz23juridico\.com\.br([^<]*)<\/loc>/g),
    ].map((match) => match[1]);
    expect(sitemapRoutes.sort()).toEqual([...indexablePublicRoutes].sort());

    for (const route of indexablePublicRoutes) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 }), `h1 em ${route}`).toBeVisible();
      await expect(page).toHaveTitle(/.+/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S+/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://www.dz23juridico.com.br${route}`,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /.+/);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        "content",
        /.+/,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        "content",
        `https://www.dz23juridico.com.br${route}`,
      );
      const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(jsonLd.length, `JSON-LD em ${route}`).toBeGreaterThan(0);
      for (const structuredData of jsonLd) {
        expect(() => JSON.parse(structuredData), `JSON-LD válido em ${route}`).not.toThrow();
      }
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `axe em ${route}`).toEqual([]);
    }
  });

  test("publica metadados sociais e posiciona o skip link antes da navegação", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/dz23-favicon-32.png");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.json");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      "/apple-touch-icon.png",
    );
    await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute(
      "content",
      "yes",
    );
    let faviconSize = 0;
    for (const iconPath of [
      "/dz23-favicon-32.png",
      "/apple-touch-icon.png",
      "/dz23-pwa-192.png",
      "/dz23-pwa-512.png",
    ]) {
      const iconResponse = await page.request.get(iconPath);
      expect(iconResponse.ok(), `ícone ${iconPath}`).toBeTruthy();
      expect(iconResponse.headers()["content-type"]).toContain("image/png");
      if (iconPath === "/dz23-favicon-32.png") {
        faviconSize = (await iconResponse.body()).byteLength;
      }
    }
    const originalMarkResponse = await page.request.get("/dz23-juridico-mark.png");
    expect(originalMarkResponse.ok()).toBeTruthy();
    expect(
      faviconSize * 10,
      "favicon deve transferir menos de 10% do PNG de marca original",
    ).toBeLessThan((await originalMarkResponse.body()).byteLength);
    const manifestResponse = await page.request.get("/manifest.json");
    const manifest = await manifestResponse.json();
    expect(manifest.icons).toEqual([
      {
        src: "/dz23-pwa-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/dz23-pwa-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ]);
    const originalMarkWasRequestedByThePage = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((entry) => new URL(entry.name).pathname === "/dz23-juridico-mark.png"),
    );
    expect(originalMarkWasRequestedByThePage).toBe(false);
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

  test("não requisita recursos de terceiros antes de consentimento", async ({ page }) => {
    const httpRequests: string[] = [];
    page.on("request", (request) => {
      if (/^https?:/.test(request.url())) httpRequests.push(request.url());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const appOrigin = new URL(page.url()).origin;
    const externalRequests = httpRequests.filter((url) => new URL(url).origin !== appOrigin);
    expect(externalRequests).toEqual([]);
  });

  test("carrega o cliente de consultas somente ao entrar na área privada", async ({ page }) => {
    const scriptPaths: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scriptPaths.push(new URL(request.url()).pathname);
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The heading is SSR content and can appear before Firefox finishes loading
    // the split route modules needed for hydration. Starting a second full-page
    // navigation at that point cancels those imports and produces a misleading
    // NS_BINDING_ABORTED on the next route.
    await page.waitForLoadState("networkidle");
    const publicScriptPaths = [...scriptPaths];
    expect(
      publicScriptPaths.filter((path) =>
        /PrivateArea|SidebarLayout|services\/query-client/i.test(path),
      ),
    ).toEqual([]);

    await page.goto("/processos", { waitUntil: "commit" });
    await expect(page.getByRole("heading", { name: /Sessão necessária|Processos/ })).toBeVisible({
      timeout: 15_000,
    });
    if (await page.getByRole("heading", { name: "Sessão necessária" }).isVisible()) {
      await expect(page.getByRole("heading", { name: "Processos" })).toHaveCount(0);
      await expect(page.getByRole("navigation", { name: "Menu principal" })).toHaveCount(0);
    }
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

  test("Sala de Debate troca os quatro papéis por teclado e mostra referências fictícias", async ({
    page,
  }) => {
    await page.goto("/#debate");
    await page.waitForLoadState("networkidle");

    const tablist = page.getByRole("tablist", { name: "Perspectivas do debate demonstrativo" });
    const defenseTab = tablist.getByRole("tab", { name: "Defesa" });
    const criticTab = tablist.getByRole("tab", { name: "Crítico" });
    const evaluatorTab = tablist.getByRole("tab", { name: "Avaliador" });
    const auditorTab = tablist.getByRole("tab", { name: "Auditor" });
    const panel = page.locator("#debate-panel");

    await expect(defenseTab).toHaveAttribute("aria-selected", "true");
    await expect(panel).toHaveAttribute("aria-labelledby", "debate-tab-defesa");
    await expect(panel).toContainText("Contrato demonstrativo · página 08 · referência fictícia");
    await expect(panel).toContainText("Intervenção do advogado");

    await auditorTab.click();
    await expect(auditorTab).toHaveAttribute("aria-selected", "true");
    await expect(panel).toContainText("Origem, hash e validação externa · estados ilustrativos");

    await auditorTab.press("ArrowLeft");
    await expect(evaluatorTab).toBeFocused();
    await expect(evaluatorTab).toHaveAttribute("aria-selected", "true");
    await expect(panel).toContainText("sem fonte externa validada");

    await evaluatorTab.press("Home");
    await expect(defenseTab).toBeFocused();
    await expect(defenseTab).toHaveAttribute("aria-selected", "true");
    await expect(criticTab).toHaveAttribute("tabindex", "-1");

    await defenseTab.press("ArrowRight");
    await expect(criticTab).toBeFocused();
    await expect(criticTab).toHaveAttribute("aria-selected", "true");
    await expect(panel).toHaveAttribute("aria-labelledby", "debate-tab-critico");

    await criticTab.press("End");
    await expect(auditorTab).toBeFocused();
    await expect(auditorTab).toHaveAttribute("aria-selected", "true");
    await expect(panel).toHaveAttribute("aria-labelledby", "debate-tab-auditor");

    const results = await new AxeBuilder({ page }).include("#debate").analyze();
    expect(results.violations).toEqual([]);
  });

  test("menu móvel anuncia seu estado, mantém foco e passa Axe aberto", async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const menuButton = page.locator('button[aria-controls="menu-mobile"]');
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    const menu = page.getByRole("navigation", { name: "Navegação principal móvel" });
    await expect(menu).toBeVisible();

    // WebKit does not move keyboard focus to a button after pointer activation.
    // Reopen through the keyboard to verify focus enters the menu in WebKit.
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await menuButton.focus();
    await page.keyboard.press("Enter");
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link").first()).toBeFocused();

    const results = await new AxeBuilder({ page }).include("#menu-mobile").analyze();
    expect(results.violations).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menuButton).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(menu.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(menu).toHaveCount(0);
    await expect(page).toHaveURL(/#como-funciona$/);
  });

  test("deixa rastreadores lerem a política noindex do servidor", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.ok()).toBeTruthy();
    const body = await response.text();
    expect(body).toContain("Allow: /");
    expect(body).toContain("Sitemap: https://www.dz23juridico.com.br/sitemap.xml");
    expect(body).not.toContain("Disallow:");

    for (const route of ["/auth/login", "/processos", "/configuracoes", "/rota-que-nao-existe"]) {
      const pageResponse = await request.get(route);
      expect(pageResponse.headers()["x-robots-tag"], `X-Robots-Tag em ${route}`).toBe(
        "noindex, nofollow",
      );
    }
  });

  test("não renderiza a área do piloto sem sessão autenticada", async ({ page }) => {
    await page.context().clearCookies();
    await page.context().addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.goto("/processos");
    await expect(page.getByRole("heading", { name: "Sessão necessária" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    await expect(page.getByRole("heading", { name: "Processos" })).toHaveCount(0);
  });

  test("mantém todas as telas do piloto fechadas sem sessão", async ({ page }) => {
    test.setTimeout(180_000);
    await page.context().clearCookies();
    await page.context().addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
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
      await page.goto(route, { waitUntil: "commit" });
      await expect(page.getByRole("navigation", { name: "Menu principal" })).toHaveCount(0);
      await expect(
        page.getByRole("heading", { name: "Sessão necessária" }),
        `Rota protegida ${route} deve negar acesso sem sessão`,
      ).toBeVisible({ timeout: 15_000 });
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

  test("mantém páginas públicas honestas e desativa o envio do formulário de piloto", async ({
    page,
  }) => {
    await page.goto("/precos", { waitUntil: "commit" });
    await expect(page.getByRole("heading", { name: "Preços em definição." })).toBeVisible();
    // The help search is client-controlled; wait for the route's client assets
    // before typing, especially in Firefox and WebKit after rapid navigation.
    await page.waitForLoadState("networkidle");
    await page.goto("/ajuda", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Informações do piloto." })).toBeVisible();
    const helpSearch = page.getByRole("searchbox", { name: "Buscar na central de ajuda" });
    await expect(helpSearch).toBeVisible();
    await expect(helpSearch).toBeEnabled();
    await expect(page.getByRole("link", { name: "GitHub do projeto" }).first()).toHaveAttribute(
      "href",
      "https://github.com/LMPrado-DZ23/juridico-ai",
    );
    await expect(
      page.getByRole("link", { name: "Site · Central de ajuda" }).first(),
    ).toHaveAttribute("href", "https://dz23juridico.com.br/ajuda");
    await expect(page.getByText("17 respostas encontradas")).toBeVisible();
    await helpSearch.fill("MFA");
    await expect(page.getByText("1 resposta encontrada")).toBeVisible();
    await expect(page.getByText("Como funciona a fila de aprovação e o MFA?")).toBeVisible();
    await page.getByRole("searchbox", { name: "Buscar na central de ajuda" }).clear();
    await expect(page.getByText("17 respostas encontradas")).toBeVisible();
    await page.goto("/demo", { waitUntil: "commit" });
    await expect(page.getByText("Demonstração ilustrativa · dados fictícios")).toBeVisible();
    const demoA11y = await new AxeBuilder({ page }).analyze();
    expect(demoA11y.violations).toEqual([]);
    await page.getByRole("tab", { name: "Auditor" }).click();
    await expect(page.getByText("Referência não verificada")).toBeVisible();
    await page.goto("/piloto", { waitUntil: "commit" });
    const pilotA11y = await new AxeBuilder({ page }).analyze();
    expect(pilotA11y.violations).toEqual([]);

    await expect(page.getByRole("button", { name: "Envio indisponível" })).toBeDisabled();
    await expect(page.getByRole("note")).toContainText("Nenhum dado será enviado ou armazenado");
    await expect(page).toHaveURL(/\/piloto$/);
  });
});
