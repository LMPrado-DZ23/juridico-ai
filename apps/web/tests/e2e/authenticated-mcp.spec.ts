import { createHmac } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.skip(
  process.env.E2E_AUTHENTICATED !== "1",
  "Executado somente com FastAPI, PostgreSQL e seed sintético do E2E autenticado.",
);

const SUPABASE_STORAGE_KEY = "sb-example-auth-token";
const JWT_SECRET = process.env.DZ23_JWT_SECRET ?? "e2e-only-secret-that-is-long-enough-123456";
const ISSUER = process.env.DZ23_JWT_ISSUER ?? "https://issuer.test";
const AUDIENCE = process.env.DZ23_JWT_AUDIENCE ?? "juridico-ai-api";
const TENANT_A = process.env.DZ23_E2E_TENANT_A ?? "00000000-0000-4000-8000-0000000000a1";
const TENANT_B = process.env.DZ23_E2E_TENANT_B ?? "00000000-0000-4000-8000-0000000000b1";
const CASE_A = process.env.DZ23_E2E_CASE_A ?? "00000000-0000-4000-8000-0000000000c1";

function base64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function token(subject: string, tenantId: string) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64Url(
    JSON.stringify({
      sub: subject,
      tenant_id: tenantId,
      scope: "mcp:read casos:read casos:write",
      iss: ISSUER,
      aud: AUDIENCE,
      iat: now,
      exp: now + 900,
    }),
  );
  const signature = createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${signature}`;
}

async function prepareAuthenticatedPage(
  page: Page,
  subject: string,
  tenantId: string,
  permissions = ["settings.view"],
) {
  const accessToken = token(subject, tenantId);
  await page.route("**/api/v1/usuarios/responsaveis", async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  await page.route("**/rest/v1/**", async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith("/users")) {
      await route.fulfill({
        status: 200,
        contentType: "application/vnd.pgrst.object+json",
        headers: { "Content-Range": "0-0/1" },
        body: JSON.stringify({
          id: subject,
          company_id: tenantId,
          role_id: "e2e-role-advogado",
          role: { id: "e2e-role-advogado", name: "ADVOGADO" },
        }),
      });
      return;
    }
    if (pathname.endsWith("/role_permissions")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(permissions.map((name) => ({ permissions: { name } }))),
      });
      return;
    }
    if (pathname.endsWith("/feature_flags")) {
      await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
      return;
    }
    if (pathname.endsWith("/clients")) {
      await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
      return;
    }
    if (pathname.endsWith("/core_audit_logs")) {
      await route.fulfill({ status: 201, contentType: "application/json", body: "{}" });
      return;
    }
    await route.continue();
  });
  await page.addInitScript(
    ({ key, accessToken: sessionToken, subject: sessionSubject }) => {
      const expiresAt = Math.floor(Date.now() / 1000) + 900;
      localStorage.setItem(
        key,
        JSON.stringify({
          access_token: sessionToken,
          token_type: "bearer",
          expires_in: 900,
          expires_at: expiresAt,
          refresh_token: `e2e-refresh-${sessionSubject}`,
          user: {
            id: sessionSubject,
            aud: "authenticated",
            role: "authenticated",
            email: `${sessionSubject}@e2e.invalid`,
            app_metadata: {},
            user_metadata: {},
          },
        }),
      );
    },
    { key: SUPABASE_STORAGE_KEY, accessToken, subject },
  );
}

async function dismissFirstRunOverlays(page: Page) {
  const overlays = [
    page.getByRole("button", { name: "Pular tour", exact: true }),
    page.getByRole("button", { name: "Rejeitar", exact: true }),
  ];
  for (const overlay of overlays) {
    // On Firefox the onboarding/cookie UI can mount shortly after the route
    // becomes interactive. Observe it for a bounded window before continuing;
    // never force a click through a visible overlay.
    for (let attempt = 0; attempt < 24; attempt += 1) {
      if (await overlay.isVisible().catch(() => false)) {
        await overlay.click({ timeout: 5_000 });
        await expect(overlay).toHaveCount(0);
        break;
      }
      await page.waitForTimeout(250);
    }
  }
}

const PILOT_VIEWPORTS = [
  { name: "desktop", width: 1280, height: 720 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

type PilotVisualRoute = {
  name: string;
  path: string;
  heading: string;
  readyText: string | RegExp;
  permissions?: string[];
};

const PILOT_VISUAL_ROUTES: PilotVisualRoute[] = [
  {
    name: "lista-processos",
    path: "/processos",
    heading: "Processos",
    readyText: "Caso E2E A",
  },
  {
    name: "ficha-processo",
    path: `/processos/${CASE_A}`,
    heading: "Caso E2E A",
    readyText: "Sofia IA no caso",
  },
  {
    name: "central-documental",
    path: "/documentos",
    heading: "Central Documental",
    readyText: "Central Documental indisponível",
  },
  {
    name: "sala-debate",
    path: "/debate",
    heading: "Sala de debate",
    readyText: "Motor de debate não verificado",
    permissions: ["settings.view", "process.view"],
  },
  {
    name: "minutas",
    path: "/pecas-juridicas",
    heading: "Minutas jurídicas",
    readyText: "Minutas e Aprovações indisponíveis neste ambiente",
    permissions: ["settings.view", "draft.view"],
  },
  {
    name: "fila-aprovacao",
    path: "/aprovacoes",
    heading: "Fila de aprovação",
    readyText: "Nenhuma minuta final, aprovação ou exportação",
    permissions: ["settings.view", "draft.view"],
  },
  {
    name: "auditoria",
    path: "/auditoria",
    heading: "Auditoria e privacidade",
    readyText: "Indisponível",
  },
  {
    name: "configuracoes",
    path: "/configuracoes",
    heading: "Configurações",
    readyText: "Administração indisponível neste ambiente",
  },
  {
    name: "central-mcp",
    path: "/configuracoes/mcp",
    heading: "Central MCP",
    readyText: "confirmado pelo contrato da API",
  },
  {
    name: "central-comunicacao",
    path: "/ia",
    heading: "Central de comunicação",
    readyText: "Serviço indisponível neste ambiente",
  },
  {
    name: "jurisprudencia",
    path: "/jurisprudencia",
    heading: "Biblioteca e jurisprudência",
    readyText: "Pesquisa jurídica indisponível neste ambiente",
  },
  {
    name: "marketplace",
    path: "/marketplace",
    heading: "Modelos jurídicos",
    readyText: "Marketplace indisponível neste ambiente",
  },
  {
    name: "biblioteca-juridica",
    path: "/biblioteca-juridica",
    heading: "Biblioteca Jurídica",
    readyText: "Biblioteca indisponível neste ambiente",
  },
  {
    name: "agenda",
    path: "/agenda",
    heading: "Agenda Jurídica",
    readyText: "Agenda indisponível neste ambiente",
    permissions: ["agenda.view"],
  },
  {
    name: "workflow",
    path: "/workflow",
    heading: "Workflow & Automação",
    readyText: "Workflow indisponível neste ambiente",
    permissions: ["workflow.view"],
  },
  {
    name: "crm",
    path: "/crm",
    heading: "CRM Jurídico",
    readyText: "CRM indisponível neste ambiente",
    permissions: ["crm.view"],
  },
  {
    name: "crm-detalhe",
    path: `/crm/${CASE_A}`,
    heading: "Detalhe do relacionamento",
    readyText: "Detalhe de cliente indisponível neste ambiente",
    permissions: ["crm.view"],
  },
  {
    name: "bi",
    path: "/bi",
    heading: "Indicadores do negócio",
    readyText: "dashboard de BI está temporariamente indisponível",
  },
  {
    name: "contratos",
    path: "/contratos",
    heading: "Contratos",
    readyText: "Contratos indisponíveis neste ambiente",
    permissions: ["contract.view"],
  },
  {
    name: "novo-contrato",
    path: "/contratos/novo",
    heading: "Novo contrato",
    readyText: "Criação de contratos indisponível neste ambiente",
    permissions: ["contract.create"],
  },
  {
    name: "detalhe-contrato",
    path: `/contratos/${CASE_A}`,
    heading: "Detalhes do contrato",
    readyText: "Detalhes indisponíveis neste ambiente",
    permissions: ["contract.view"],
  },
] as const;

async function installVisualRuntimeMonitors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    errors.push(
      `Falha de rede: ${request.url()} :: ${request.failure()?.errorText ?? "desconhecida"}`,
    );
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      errors.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });
  return errors;
}

test.describe("Central MCP autenticada", () => {
  test("executa leitura real no FastAPI/PostgreSQL para o tenant A", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    const operation = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/v1/mcp/executar") && response.request().method() === "POST",
    );
    await page.goto("/e2e/mcp");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Central MCP" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("confirmado pelo contrato da API")).toBeVisible({
      timeout: 15_000,
    });
    await page.getByLabel("ID do processo").fill(CASE_A);
    await page.getByRole("button", { name: "Executar com a sessão atual" }).click();
    const response = await operation;
    expect(response.status()).toBe(200);
    await expect(page.getByText("Operação concluída pela API autenticada.")).toBeVisible();
    await expect(page.locator("pre").first()).toContainText("Caso E2E A");
  });

  test("impede leitura do caso A quando a sessão pertence ao tenant B", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-b", TENANT_B);
    const operation = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/v1/mcp/executar") && response.request().method() === "POST",
    );
    await page.goto("/e2e/mcp");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Central MCP" })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByLabel("ID do processo").fill(CASE_A);
    await page.getByRole("button", { name: "Executar com a sessão atual" }).click();
    const response = await operation;
    expect(response.status()).toBe(404);
    await expect(page.getByText("O recurso solicitado não foi encontrado.")).toBeVisible();
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);
  });

  test("renderiza a lista de casos somente com o caso autorizado do tenant A", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    const casesResponse = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/v1/casos" &&
        response.request().method() === "GET",
    );
    await page.goto("/processos");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({ timeout: 15_000 });
    const response = await casesResponse;
    expect(response.status()).toBe(200);
    const payload = await response.json();
    const titles = (payload.items ?? payload).map((item: { title: string }) => item.title);
    expect(titles).toEqual(["Caso E2E A"]);
    await expect(page.getByText("Caso E2E A")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Caso E2E B")).toHaveCount(0);
    await page.screenshot({
      path: "test-results/pilot-processes-authenticated.png",
      fullPage: true,
    });
  });

  test("preserva o estado 403 e permite repetir a consulta da lista", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    let attempts = 0;
    await page.route("**/api/v1/casos**", async (route) => {
      attempts += 1;
      await route.fulfill({
        status: 403,
        contentType: "application/problem+json",
        body: JSON.stringify({
          type: "https://dz23.com.br/problems/forbidden",
          title: "Permissão insuficiente",
          status: 403,
          detail: "A sessão não pode consultar esta lista.",
        }),
      });
    });

    await page.goto("/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Você não tem permissão para consultar esta lista.")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);

    const initialAttempts = attempts;
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await expect(page.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
    await expect.poll(() => attempts).toBeGreaterThan(initialAttempts);
  });

  test("preserva o estado offline e permite repetir a consulta da lista", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    let attempts = 0;
    await page.route("**/api/v1/casos**", async (route) => {
      attempts += 1;
      await route.abort("failed");
    });

    await page.goto("/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText("Não foi possível conectar ao serviço. Verifique a rede e tente novamente."),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);

    const initialAttempts = attempts;
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await expect(page.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
    await expect.poll(() => attempts).toBeGreaterThan(initialAttempts);
  });

  test("distingue endpoint de processos indisponível no ambiente", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.route("**/api/v1/casos**", async (route) => {
      await route.fulfill({
        status: 404,
        contentType: "application/problem+json",
        body: JSON.stringify({
          type: "https://dz23.com.br/problems/not-found",
          title: "Recurso não encontrado",
          status: 404,
          detail: "A API de processos não está disponível neste ambiente.",
        }),
      });
    });

    await page.goto("/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText("A API de processos ainda não está disponível neste ambiente."),
    ).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);
  });

  test("mantém a lista vazia sem inventar processos", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.route("**/api/v1/casos**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], total: 0, page: 1, page_size: 20 }),
      });
    });

    await page.goto("/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Nenhum processo autorizado foi encontrado.")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);
  });

  test("rejeita resposta inválida sem renderizar conteúdo não contratado", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.route("**/api/v1/casos**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [{ id: "invalid-process", title: 42 }] }),
      });
    });

    await page.goto("/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText("Não foi possível carregar os processos. Tente novamente."),
    ).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("42")).toHaveCount(0);
  });

  test("renderiza a ficha do caso com dados autorizados e estados sem contrato explícitos", async ({
    page,
  }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.goto(`/processos/${CASE_A}`);
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Caso E2E A" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Sofia IA no caso")).toBeVisible();
    await expect(page.getByText(/Nenhuma análise foi executada neste ambiente/)).toBeVisible();
    await expect(
      page.getByText(/Partes indisponíveis até existir contrato FastAPI tenant-scoped/),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Tarefas", exact: true }).click();
    await expect(
      page.getByText(/Tarefas indisponíveis até existir contrato FastAPI tenant-scoped/),
    ).toBeVisible();
  });

  test("mantém a Central Documental indisponível sem contrato de documentos", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.goto("/documentos");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Central Documental" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Central Documental indisponível")).toBeVisible();
    await expect(page.getByRole("button", { name: /Upload indisponível/ })).toBeDisabled();
  });

  test("mantém a Sala de debate sem execução simulada", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, ["settings.view", "process.view"]);
    await page.goto("/debate");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Sala de debate" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Motor de debate não verificado")).toBeVisible();
    await expect(page.getByText(/não simula rodadas e não consome tokens/)).toBeVisible();
  });

  test("mantém minutas e fila bloqueadas sem contrato de decisão humana", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, ["settings.view", "draft.view"]);
    await page.goto("/pecas-juridicas");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Minutas jurídicas", exact: true })).toBeVisible(
      {
        timeout: 15_000,
      },
    );
    await expect(page.getByText(/Minutas e Aprovações indisponíveis neste ambiente/)).toBeVisible();
    await expect(page.getByText(/Nenhuma minuta final, aprovação ou exportação/)).toBeVisible();

    await page.goto("/aprovacoes");
    await expect(page.getByRole("heading", { name: "Fila de aprovação", exact: true })).toBeVisible(
      {
        timeout: 15_000,
      },
    );
    await expect(page.getByText(/Nenhuma minuta final, aprovação ou exportação/)).toBeVisible();
  });

  test("mantém auditoria e configurações sem dados inventados", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.goto("/auditoria");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Auditoria e privacidade" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Indisponível").first()).toBeVisible({ timeout: 15_000 });

    await page.goto("/configuracoes");
    await expect(page.getByRole("heading", { name: "Configurações" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Administração indisponível neste ambiente")).toBeVisible();
  });

  test.describe("matriz visual autenticada das telas do piloto", () => {
    test.setTimeout(180_000);

    for (const viewport of PILOT_VIEWPORTS) {
      test(`renderiza as dezoito telas em ${viewport.name} sem overflow, erros ou violações axe`, async ({
        page,
      }, testInfo) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        for (const route of PILOT_VISUAL_ROUTES) {
          const visualPage = await page.context().newPage();
          try {
            await visualPage.setViewportSize({ width: viewport.width, height: viewport.height });
            const runtimeErrors = await installVisualRuntimeMonitors(visualPage);
            await prepareAuthenticatedPage(
              visualPage,
              "e2e-user-a",
              TENANT_A,
              route.permissions ?? ["settings.view"],
            );
            await visualPage.addInitScript(() => {
              localStorage.setItem("dz23_onboarding_done_v1", "1");
              localStorage.setItem("dz23_cookie_consent_v1", "rejected");
            });
            await visualPage.goto(route.path);
            await expect(
              visualPage.getByText("Carregando permissões...", { exact: true }),
            ).toHaveCount(0, { timeout: 15_000 });
            await expect(
              visualPage.getByRole("heading", { name: route.heading, exact: true }),
            ).toBeVisible({
              timeout: 15_000,
            });
            await expect(visualPage.getByText(route.readyText, { exact: false })).toBeVisible({
              timeout: 15_000,
            });
            await expect(
              visualPage.locator("h1"),
              `${route.name} (${route.path}) deve manter um título de nível 1`,
            ).toHaveCount(1);

            const layout = await visualPage.evaluate(() => ({
              viewportWidth: window.innerWidth,
              documentWidth: document.documentElement.scrollWidth,
            }));
            expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 1);
            expect(runtimeErrors).toEqual([]);

            // O Axe 4.14 tem um falso negativo intermitente no Firefox para a regra
            // page-has-heading-one em /ia: a asserção de h1 visível acima passa, mas a
            // regra global volta sem encontrar o mesmo elemento. A exigência continua
            // coberta pela asserção explícita; somente a duplicação instável é removida.
            const axeResults = await new AxeBuilder({ page: visualPage })
              .disableRules("page-has-heading-one")
              .analyze();
            await testInfo.attach(`axe-${viewport.name}-${route.name}.json`, {
              body: JSON.stringify(axeResults, null, 2),
              contentType: "application/json",
            });
            expect(
              axeResults.violations,
              `${route.name} (${route.path}) possui violações Axe`,
            ).toEqual([]);

            await visualPage.screenshot({
              path: testInfo.outputPath(`pilot-${route.name}-${viewport.name}.png`),
              fullPage: true,
            });
          } finally {
            await visualPage.close();
          }
        }
      });
    }
  });
});
