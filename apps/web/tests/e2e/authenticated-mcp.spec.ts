import {
  dismissFirstRunOverlays,
  gotoAuthenticated,
  installAuthenticatedSession,
  reloadAuthenticated,
} from "./authenticated-session-harness";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { registerW1PilotSurfaces } from "./w1-pilot-surfaces";
import { uploadResumeStorageKey } from "@/modules/documents/services/upload-resume-store";

test.skip(
  process.env.E2E_AUTHENTICATED !== "1",
  "Executado somente com FastAPI, PostgreSQL e seed sintético do E2E autenticado.",
);

registerW1PilotSurfaces();

const JWT_SECRET = process.env.DZ23_JWT_SECRET ?? "e2e-only-secret-that-is-long-enough-123456";
const ISSUER = process.env.DZ23_JWT_ISSUER ?? "https://issuer.test";
const AUDIENCE = process.env.DZ23_JWT_AUDIENCE ?? "juridico-ai-api";
const TENANT_A = process.env.DZ23_E2E_TENANT_A ?? "00000000-0000-4000-8000-0000000000a1";
const TENANT_B = process.env.DZ23_E2E_TENANT_B ?? "00000000-0000-4000-8000-0000000000b1";
const CASE_A = process.env.DZ23_E2E_CASE_A ?? "00000000-0000-4000-8000-0000000000c1";

function base64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function token(subject: string, tenantId: string, scope = "mcp:read casos:read casos:write") {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64Url(
    JSON.stringify({
      sub: subject,
      tenant_id: tenantId,
      scope,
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
  portal = false,
) {
  const accessToken = token(subject, tenantId, portal ? "portal:read" : undefined);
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
          role: { id: "e2e-role-advogado", name: portal ? "CLIENTE_PORTAL" : "ADVOGADO" },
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
  await installAuthenticatedSession(page, {
    subject,
    tenantId,
    accessToken,
    permissions,
    role: portal ? "CLIENTE_PORTAL" : undefined,
  });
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
    permissions: ["settings.view", "process.view"],
  },
  {
    name: "ficha-processo",
    path: `/processos/${CASE_A}`,
    heading: "Caso E2E A",
    readyText: "Sofia IA no caso",
    permissions: ["settings.view", "process.view"],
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

const selectedRouteName = process.env.E2E_VISUAL_ROUTE;
const selectedViewportName = process.env.E2E_VISUAL_VIEWPORT;
const visualRoutes = selectedRouteName
  ? PILOT_VISUAL_ROUTES.filter((route) => route.name === selectedRouteName)
  : PILOT_VISUAL_ROUTES;
const visualViewports = selectedViewportName
  ? PILOT_VIEWPORTS.filter((viewport) => viewport.name === selectedViewportName)
  : PILOT_VIEWPORTS;

if (selectedRouteName && visualRoutes.length === 0) {
  throw new Error(`Rota visual E2E desconhecida: ${selectedRouteName}`);
}
if (selectedViewportName && visualViewports.length === 0) {
  throw new Error(`Viewport visual E2E desconhecido: ${selectedViewportName}`);
}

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
  test("FE-PORTAL-02 retorna ao Portal após login pelo formulário", async ({ page, baseURL }) => {
    test.setTimeout(180_000);
    await prepareAuthenticatedPage(page, "e2e-portal-user-a", TENANT_A, ["settings.view"], true);
    const corsHeaders = {
      "access-control-allow-origin": new URL(baseURL!).origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": "authorization, content-type, accept",
      "access-control-allow-methods": "GET, OPTIONS",
    };
    let sessionExpired = false;
    let rejectedUserRequests = 0;
    await page.route("**/auth/v1/user", async (route) => {
      if (!sessionExpired || route.request().method() !== "GET") {
        await route.fallback();
        return;
      }
      rejectedUserRequests++;
      await route.fulfill({
        status: 401,
        headers: { ...corsHeaders, "x-supabase-api-version": "2024-01-01" },
        json: { code: "bad_jwt", error_code: "bad_jwt", msg: "Sessão sintética expirada" },
      });
    });
    await page.route("**/api/v1/portal/resumo", async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({
          status: 204,
          headers: corsHeaders,
        });
        return;
      }
      await route.fulfill({
        headers: corsHeaders,
        json: { context: { display_name: "Cliente sintético" }, counts: { processes: 0 } },
      });
    });
    const portalRequests: { method: string; authorization: string | null }[] = [];
    await page.route("**/api/v1/portal/processos*", async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({
          status: 204,
          headers: corsHeaders,
        });
        return;
      }
      const request = route.request();
      portalRequests.push({
        method: request.method(),
        authorization: await request.headerValue("authorization"),
      });
      await route.fulfill({
        headers: corsHeaders,
        json: { items: [], total: 0 },
      });
    });

    await gotoAuthenticated(page, "/portal-cliente");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Olá, Cliente sintético" })).toBeVisible({
      timeout: 45_000,
    });
    const processesLink = page.getByRole("link", { name: "Meus processos", exact: true });
    if (!(await processesLink.isVisible())) {
      await page.getByRole("button", { name: "Abrir menu de navegação" }).click();
    }
    await expect(processesLink).toBeVisible();
    portalRequests.length = 0;
    sessionExpired = true;
    await processesLink.click();
    const reauthenticate = page.getByRole("link", { name: "Entrar novamente", exact: true });
    await expect(reauthenticate).toBeVisible({ timeout: 45_000 });
    expect(rejectedUserRequests).toBeGreaterThan(0);
    expect(portalRequests).toHaveLength(0);
    sessionExpired = false;
    await reauthenticate.click();
    await expect(page).toHaveURL(/\/auth\/login(?:\?|$)/);
    await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible({ timeout: 45_000 });
    await page.getByLabel("E-mail").fill("synthetic@e2e.invalid");
    await page.getByLabel("Senha", { exact: true }).fill("synthetic-e2e-password");
    await page.getByRole("button", { name: "Entrar com senha" }).click();
    await expect(page).toHaveURL(/\/portal-cliente\/processos\/?$/, { timeout: 20_000 });
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Meus Processos" })).toBeVisible({
      timeout: 45_000,
    });
    await expect(page.getByText("Nenhum processo disponível")).toBeVisible();
    expect(portalRequests.length).toBeGreaterThan(0);
    for (const request of portalRequests) {
      expect(request.method).toBe("GET");
      expect(request.authorization).toMatch(/^Bearer\s+.+/);
    }
  });
  test("executa leitura real no FastAPI/PostgreSQL para o tenant A", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    const operation = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/v1/mcp/executar") && response.request().method() === "POST",
    );
    await gotoAuthenticated(page, "/e2e/mcp");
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
    await gotoAuthenticated(page, "/e2e/mcp");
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
    await gotoAuthenticated(page, "/processos");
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

  test("confirma prazo e filtra o caso por data inclusiva", async ({ page }) => {
    // A autenticação e as duas navegações excedem o limite padrão em navegadores lentos.
    test.setTimeout(90_000);
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, ["process.view", "process.edit"]);
    await gotoAuthenticated(page, `/processos/${CASE_A}`);
    await dismissFirstRunOverlays(page);
    await page.getByRole("tab", { name: "Prazos" }).click();
    const panel = page.getByRole("region", { name: "Prazos confirmados" });
    await expect(panel).toBeVisible();
    await panel.getByLabel("Data do prazo").fill("2027-03-15");
    await panel.getByRole("checkbox", { name: "Conferi a data e confirmo este prazo." }).check();
    const confirmation = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === `/api/v1/casos/${CASE_A}/prazos-confirmados`,
    );
    await panel.getByRole("button", { name: "Confirmar prazo" }).click();
    const confirmedResponse = await confirmation;
    expect(confirmedResponse.status()).toBe(200);
    const confirmedDeadline: { id: string; due_date: string } = await confirmedResponse.json();
    expect(confirmedDeadline.due_date).toBe("2027-03-15");
    await expect(panel.getByText("Prazo confirmado.", { exact: true })).toBeVisible();
    await expect
      .poll(() => panel.getByText("15/03/2027", { exact: true }).count())
      .toBeGreaterThan(0);
    await gotoAuthenticated(page, "/processos");
    await dismissFirstRunOverlays(page);
    await page.getByLabel("Data inicial").fill("2027-03-15");
    await page.getByLabel("Data final").fill("2027-03-15");
    const response = page.waitForResponse((item) => {
      const url = new URL(item.url());
      return (
        url.pathname === "/api/v1/casos" &&
        url.searchParams.get("prazo_confirmado_de") === "2027-03-15"
      );
    });
    await page.getByRole("button", { name: "Aplicar prazo" }).click();
    expect((await response).status()).toBe(200);
    await expect(page.getByRole("link", { name: "Caso E2E A", exact: true })).toBeVisible();
    await expect(page.getByText("Caso E2E B")).toHaveCount(0);
    const deadlines = page.waitForResponse(
      (response) =>
        response.request().method() === "GET" &&
        new URL(response.url()).pathname === `/api/v1/casos/${CASE_A}/prazos-confirmados`,
    );
    await gotoAuthenticated(page, `/processos/${CASE_A}`);
    await dismissFirstRunOverlays(page);
    await page.getByRole("tab", { name: "Prazos" }).click();
    const deadlinesResponse = await deadlines;
    expect(deadlinesResponse.status()).toBe(200);
    const deadlinePage: { items: { id: string; due_date: string }[] } =
      await deadlinesResponse.json();
    const matchingIndexes = deadlinePage.items.flatMap((item, index) =>
      item.id === confirmedDeadline.id ? [index] : [],
    );
    expect(matchingIndexes).toHaveLength(1);
    // A lista renderiza os itens na ordem do contrato. O índice vem do ID confirmado.
    const deadlineRow = panel.getByRole("listitem").nth(matchingIndexes[0]!);
    await expect(deadlineRow.getByText("15/03/2027", { exact: true })).toBeVisible();
    const revocation = page.waitForResponse(
      (response) =>
        response.request().method() === "DELETE" &&
        new URL(response.url()).pathname ===
          `/api/v1/casos/${CASE_A}/prazos-confirmados/${confirmedDeadline.id}`,
    );
    await deadlineRow.getByRole("button", { name: "Revogar", exact: true }).click();
    await deadlineRow.getByRole("button", { name: "Confirmar revogação" }).click();
    expect((await revocation).status()).toBe(200);
    await expect(panel.getByText("Confirmação revogada.")).toBeVisible();
  });

  test("busca global abre um processo autorizado pela API da sessão", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, ["process.view"]);
    await gotoAuthenticated(page, "/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({ timeout: 15_000 });
    await page.keyboard.press("Control+k");
    const search = page.getByRole("searchbox", { name: "Buscar páginas e processos" });
    await expect(search).toBeVisible();
    const response = page.waitForResponse((item) => {
      const url = new URL(item.url());
      return url.pathname === "/api/v1/casos/busca" && item.request().method() === "POST";
    });
    await search.fill("Caso E2E");
    const searchResponse = await response;
    expect(searchResponse.status()).toBe(200);
    const searchPayload = await searchResponse.json();
    expect(searchPayload.items.map((item: { id: string }) => item.id)).toContain(CASE_A);
    const results = page.getByRole("region", { name: "Processos encontrados" });
    await expect(results.getByRole("button", { name: /Caso E2E A/ })).toBeVisible();
    await expect(results.getByRole("button", { name: /Caso E2E B/ })).toHaveCount(0);
    await results.getByRole("button", { name: /Caso E2E A/ }).click();
    await expect(page).toHaveURL(new RegExp(`/processos/${CASE_A}$`));
  });

  test("exporta somente os processos carregados e autorizados em CSV", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, [
      "settings.view",
      "process.view",
      "process.export",
    ]);
    await gotoAuthenticated(page, "/processos");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Caso E2E A")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Caso E2E B")).toHaveCount(0);

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Exportar" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^processos_\d{4}-\d{2}-\d{2}\.csv$/);

    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const contents = await readFile(filePath!, "utf8");
    expect(contents).toContain("\uFEFFNúmero;Título;Cliente;Status;Tribunal;Assunto;Data");
    expect(contents).toContain("Caso E2E A");
    expect(contents).not.toContain("Caso E2E B");
  });

  test("bloqueia exportação quando a lista autorizada está truncada", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, [
      "settings.view",
      "process.view",
      "process.export",
    ]);
    await page.route("**/api/v1/casos", async (route) => {
      const response = await route.fetch();
      const payload = await response.json();
      await route.fulfill({ response, json: { ...payload, total: payload.items.length + 1 } });
    });
    await gotoAuthenticated(page, "/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByText("Lista possivelmente incompleta")).toBeVisible();
    await expect(page.getByRole("button", { name: "Exportar" })).toBeDisabled();
  });

  test("filtra a lista pela prioridade escolhida e mantém o estado sem resultados", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await gotoAuthenticated(page, "/processos");
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Carregando permissões…", { exact: true })).toHaveCount(0, {
      timeout: 30_000,
    });
    await dismissFirstRunOverlays(page);

    const filteredResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        url.pathname === "/api/v1/casos" &&
        url.searchParams.get("priority") === "low" &&
        response.request().method() === "GET"
      );
    });
    await page.getByRole("combobox", { name: "Filtrar por prioridade" }).click();
    await page.getByRole("option", { name: "Baixa" }).click();

    const response = await filteredResponse;
    expect(response.status()).toBe(200);
    expect((await response.json()).items).toEqual([]);
    await expect(
      page.getByText("Nenhum processo corresponde aos filtros selecionados."),
    ).toBeVisible();
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);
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

    await gotoAuthenticated(page, "/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Você não tem permissão para consultar esta lista.")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);

    const initialAttempts = attempts;
    await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
    await expect(page.getByRole("button", { name: "Tentar novamente", exact: true })).toBeVisible();
    await expect.poll(() => attempts).toBeGreaterThan(initialAttempts);
  });

  test("preserva o estado offline e permite repetir a consulta da lista", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    let attempts = 0;
    await page.route("**/api/v1/casos**", async (route) => {
      attempts += 1;
      await route.abort("failed");
    });

    await gotoAuthenticated(page, "/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText("Não foi possível conectar ao serviço. Verifique a rede e tente novamente."),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Caso E2E A")).toHaveCount(0);

    const initialAttempts = attempts;
    await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
    await expect(page.getByRole("button", { name: "Tentar novamente", exact: true })).toBeVisible();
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

    await gotoAuthenticated(page, "/processos");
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

    await gotoAuthenticated(page, "/processos");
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

    await gotoAuthenticated(page, "/processos");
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

  test("mantém loading da ficha até a resposta autorizada chegar", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    let releaseResponse!: () => void;
    let requestStarted = false;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });
    await page.route("**/api/v1/casos/**", async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      if (pathname !== `/api/v1/casos/${CASE_A}`) {
        await route.continue();
        return;
      }
      requestStarted = true;
      await responseGate;
      await route.continue();
    });

    await gotoAuthenticated(page, `/processos/${CASE_A}`);
    await expect.poll(() => requestStarted).toBe(true);
    await expect(page.getByText("Carregando processo...")).toBeVisible();
    releaseResponse();
    await expect(page.getByRole("heading", { name: "Caso E2E A" })).toBeVisible({
      timeout: 15_000,
    });
  });

  for (const failure of [
    {
      name: "403",
      status: 403,
      problemType: "forbidden",
      expected: "Você não tem permissão para consultar este caso.",
      detail: "A sessão não pode consultar este caso.",
    },
    {
      name: "404",
      status: 404,
      problemType: "not-found",
      expected: "Este caso não foi encontrado na empresa da sessão autenticada.",
      detail: "O caso não foi encontrado para esta sessão.",
    },
    {
      name: "erro 500",
      status: 500,
      problemType: "internal-error",
      expected: "Não foi possível carregar os dados deste caso.",
      detail: "A API de casos está temporariamente indisponível.",
    },
    {
      name: "offline",
      status: 0,
      problemType: "offline",
      expected: "Não foi possível conectar ao serviço. Verifique sua rede e tente novamente.",
      detail: "",
    },
  ] as const) {
    test(`ficha do processo distingue ${failure.name} e permite tentar novamente`, async ({
      page,
    }) => {
      await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
      let attempts = 0;
      await page.route("**/api/v1/casos/**", async (route) => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname !== `/api/v1/casos/${CASE_A}`) {
          await route.continue();
          return;
        }
        attempts += 1;
        if (failure.name === "offline") {
          await route.abort("failed");
          return;
        }
        await route.fulfill({
          status: failure.status,
          contentType: "application/problem+json",
          body: JSON.stringify({
            type: `https://dz23.com.br/problems/${failure.problemType}`,
            title: failure.name,
            status: failure.status,
            detail: failure.detail,
          }),
        });
      });

      await gotoAuthenticated(page, "/processos");
      await expect(page.getByRole("heading", { name: "Processos" })).toBeVisible({
        timeout: 15_000,
      });
      await page.getByRole("button", { name: "Pular tour", exact: true }).click({
        timeout: 15_000,
      });
      await expect(page.getByRole("button", { name: "Pular tour", exact: true })).toHaveCount(0);
      await page.getByRole("link", { name: "Caso E2E A", exact: true }).click();
      await expect.poll(() => attempts).toBeGreaterThan(0);
      await expect(page.getByRole("heading", { name: "Detalhes indisponíveis" })).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByText(failure.expected, { exact: true })).toBeVisible();
      await expect(page.getByText("Caso E2E A")).toHaveCount(0);

      const attemptsBeforeRetry = attempts;
      await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
      await expect.poll(() => attempts).toBeGreaterThan(attemptsBeforeRetry);
      await expect(page.getByText(failure.expected, { exact: true })).toBeVisible();
      await expect(page.getByText("Caso E2E A")).toHaveCount(0);
    });
  }

  test("renderiza a ficha do caso com dados autorizados e estados sem contrato explícitos", async ({
    page,
  }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    const legacyProcessRequests: string[] = [];
    const autosContractRequests: string[] = [];
    const legacyProcessRelations = new Set([
      "processes",
      "process_parties",
      "process_events",
      "process_reminders",
      "process_fees",
      "process_sources",
      "process_sync_logs",
      "process_updates",
      "tasks",
    ]);
    const configuredSupabaseOrigin = process.env.VITE_SUPABASE_URL
      ? new URL(process.env.VITE_SUPABASE_URL).origin
      : undefined;
    page.on("request", (request) => {
      const url = new URL(request.url());
      const isSupabaseHost =
        url.origin === configuredSupabaseOrigin ||
        url.hostname === "supabase.co" ||
        url.hostname.endsWith(".supabase.co") ||
        url.hostname === "supabase.com" ||
        url.hostname.endsWith(".supabase.com");
      const relation = url.pathname.split("/")[3];
      if (
        isSupabaseHost &&
        url.pathname.startsWith("/rest/v1/") &&
        relation &&
        legacyProcessRelations.has(relation)
      ) {
        legacyProcessRequests.push(`${request.method()} ${url.pathname}`);
      }
      if (
        url.pathname === `/api/v1/processos/${CASE_A}/autos` ||
        url.pathname.startsWith(`/api/v1/processos/${CASE_A}/autos/`)
      ) {
        autosContractRequests.push(`${request.method()} ${url.pathname}`);
      }
    });
    await gotoAuthenticated(page, `/processos/${CASE_A}`);
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Caso E2E A" })).toBeVisible({
      timeout: 15_000,
    });
    const autosViewer = page.locator(`[data-process-id="${CASE_A}"]`);
    await expect(
      autosViewer.getByRole("heading", { name: "Visualizador de autos indisponível" }),
    ).toBeVisible();
    await expect(autosViewer.getByText(/Nenhuma página ou referência foi carregada/)).toBeVisible();
    await expect(autosViewer.getByRole("heading", { name: "Referências" })).toBeVisible();
    await expect(autosViewer.getByRole("button")).toHaveCount(0);
    await expect(autosViewer.getByText(/Página \d+ de \d+/)).toHaveCount(0);
    expect(autosContractRequests).toEqual([]);
    await expect(page.getByText("Sofia IA no caso")).toBeVisible();
    await expect(page.getByText(/Nenhuma análise foi executada neste ambiente/)).toBeVisible();
    await expect(
      page.getByText(
        /Partes indisponíveis até existir contrato FastAPI tenant-scoped. Nenhum dado foi exibido/,
      ),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Tarefas", exact: true }).click();
    await expect(
      page.getByText(
        /Tarefas indisponíveis até existir contrato FastAPI tenant-scoped. Nenhuma tarefa foi carregada/,
      ),
    ).toBeVisible();
    await expect(page.getByPlaceholder("Título da tarefa...")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Adicionar", exact: true })).toBeDisabled();

    await page.getByRole("tab", { name: /^Anotações(?:\s+\d+)?$/ }).click();
    await expect(
      page.getByText(
        /Anotações indisponíveis até existir contrato FastAPI tenant-scoped. Nenhuma anotação foi carregada/,
      ),
    ).toBeVisible();
    await expect(page.getByPlaceholder(/Digite sua anotação/)).toBeDisabled();
    await expect(page.getByRole("button", { name: "Salvar Anotação" })).toBeDisabled();

    await page.getByRole("tab", { name: "Provas", exact: true }).click();
    await expect(page.getByText("Pesquisa autorizada", { exact: true })).toBeVisible();
    for (const fieldName of ["Termo de busca", "Tribunal", "Data", "Vigência", "Fonte"]) {
      await expect(page.getByLabel(fieldName, { exact: true })).toBeVisible();
    }
    expect(legacyProcessRequests).toEqual([]);
  });

  test("mantém exportação bloqueada quando o inventário informa autos incompletos", async ({
    page,
  }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await page.route(`**/api/v1/processos/${CASE_A}/matriz-provas`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          alegacoes: [{ id: "alegacao-e2e", texto: "Alegação sintética" }],
          provas: [{ id: "prova-e2e", titulo: "Documento sintético" }],
          celulas: [
            {
              alegacao_id: "alegacao-e2e",
              prova_id: "prova-e2e",
              estado: "documentado",
              justificativa: "Referência sintética para teste visual.",
              pagina: 1,
            },
          ],
          citacoes: [
            {
              id: "citacao-e2e",
              texto: "Trecho sintético de teste.",
              estado: "CONFIRMADA",
            },
          ],
          autos_incompletos: "Uma página ainda aguarda contabilização.",
        }),
      });
    });

    await gotoAuthenticated(page, `/processos/${CASE_A}`);
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Caso E2E A" })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole("tab", { name: "Provas", exact: true }).click();

    await expect(
      page.getByRole("status").filter({
        hasText: "Exportação bloqueada: o inventário informa autos incompletos.",
      }),
    ).toBeVisible();
    const citationText = page.getByText("Trecho sintético de teste.", { exact: true });
    const citationCard = citationText.locator("..");
    await expect(citationCard.getByText("CONFIRMADA", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Nenhuma condição bloqueante nas citações retornadas."),
    ).toHaveCount(0);
  });

  test("expõe o upload multipart e informa os metadados ainda não suportados", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await gotoAuthenticated(page, "/documentos");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Central Documental" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Carregando permissões…", { exact: true })).toHaveCount(0, {
      timeout: 15_000,
    });
    const uploadButton = page.getByRole("button", { name: "Enviar documento", exact: true });
    await expect(uploadButton).toBeEnabled();
    await uploadButton.click();
    await expect(page.getByRole("heading", { name: "Upload de Documento" })).toBeVisible();
    await expect(
      page.getByText(/Categoria, cliente e descrição ainda não fazem parte do contrato/),
    ).toBeVisible();
    await expect(page.getByLabel("Processo vinculado")).toBeVisible();
  });

  test("envia arquivo sintético pelo fluxo multipart tenant-scoped", async ({ page }, testInfo) => {
    // Upload multipart + navegação real até o inventário excede 30 s no runner Windows local.
    test.setTimeout(90_000);
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await gotoAuthenticated(page, "/documentos");

    await expect(page.getByText("Carregando permissões…", { exact: true })).toHaveCount(0, {
      timeout: 30_000,
    });
    await dismissFirstRunOverlays(page);
    await page.getByRole("button", { name: "Enviar documento", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Upload de Documento" })).toBeVisible();
    await page.getByLabel("Processo vinculado").click();
    await page.getByRole("option", { name: /Caso E2E A/ }).click();
    const fileName = `autos-e2e-${testInfo.project.name}-${Date.now()}.pdf`;
    const pdfBytes = Buffer.from("%PDF-1.4\nDZ23 synthetic upload E2E\n%%EOF\n");
    await page.locator("#document-file").setInputFiles({
      name: fileName,
      mimeType: "application/pdf",
      buffer: pdfBytes,
    });

    const completion = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().includes("/api/v1/uploads/") &&
        response.url().endsWith("/complete"),
      { timeout: 20_000 },
    );
    await page.getByRole("dialog").getByRole("button", { name: "Enviar documento" }).click();
    const completedResponse = await completion;

    expect(completedResponse.status()).toBe(200);
    const payload = await completedResponse.json();
    expect(payload.state).toBe("completed");
    expect(payload.size_bytes).toBe(pdfBytes.length);
    expect(payload.server_sha256).toMatch(/^[a-f0-9]{64}$/);
    await expect(page.getByText("Arquivo registrado", { exact: true })).toBeVisible({
      timeout: 10_000,
    });
    await expect(
      page.getByText(
        /Consulte o inventário do processo antes de afirmar que os autos estão completos/,
      ),
    ).toBeVisible();
    await gotoAuthenticated(page, `/processos/${CASE_A}`);
    await expect(page.getByRole("heading", { name: "Caso E2E A" })).toBeVisible({
      timeout: 15_000,
    });
    await dismissFirstRunOverlays(page);
    await page.getByRole("tab", { name: "Inventário", exact: true }).click();
    await expect(page.getByText(fileName, { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Autos incompletos" })).toBeVisible();
    await expect(page.getByText(/arquivo\(s\) ainda não foram contabilizados/)).toBeVisible();
    const fileCompleteness = page.getByRole("progressbar", { name: "Completude de arquivos" });
    const fileCounted = Number(await fileCompleteness.getAttribute("aria-valuenow"));
    const fileTotal = Number(await fileCompleteness.getAttribute("aria-valuemax"));
    expect(fileTotal).toBeGreaterThan(0);
    expect(fileCounted).toBeLessThan(fileTotal);
    await expect(page.getByText("Sem pendências no inventário", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Autos completos", { exact: true })).toHaveCount(0);

    const refreshedInventory = page.waitForResponse(
      (response) =>
        response.request().method() === "GET" &&
        response.url().endsWith(`/api/v1/casos/${CASE_A}/inventario`),
    );
    await page.getByRole("button", { name: "Atualizar inventário", exact: true }).click();
    const refreshedResponse = await refreshedInventory;
    expect(refreshedResponse.status()).toBe(200);
    const refreshedPayload = await refreshedResponse.json();
    expect(refreshedPayload.completude.arquivos_contabilizados).toBeLessThan(
      refreshedPayload.completude.arquivos_total,
    );
    await expect(page.getByRole("heading", { name: "Autos incompletos" })).toBeVisible();

    await reloadAuthenticated(page);
    await expect(page.getByRole("heading", { name: "Caso E2E A" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("heading", { name: "Autos incompletos" })).toBeVisible();
    await expect(page.getByText("Sem pendências no inventário", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Autos completos", { exact: true })).toHaveCount(0);
  });

  test("retoma após recarga somente com o arquivo original e as partes confirmadas", async ({
    page,
  }, testInfo) => {
    const fileName = `retomada-e2e-${testInfo.project.name}-${Date.now()}.pdf`;
    const pdfBytes = Buffer.from("%PDF-1.4\nDZ23 synthetic resumable upload\n%%EOF\n");
    const accessToken = token("e2e-user-a", TENANT_A);
    const apiUrl = process.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8010";
    const sessionResponse = await page.request.post(`${apiUrl}/api/v1/casos/${CASE_A}/uploads`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Idempotency-Key": `resume-${testInfo.project.name}-${Date.now()}`,
      },
      data: { file_name: fileName, size_bytes: pdfBytes.length, total_parts: 1 },
    });
    expect(sessionResponse.status()).toBe(201);
    const session = await sessionResponse.json();
    const partResponse = await page.request.put(`${apiUrl}/api/v1/uploads/${session.id}/parts/1`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/octet-stream",
      },
      data: pdfBytes,
    });
    expect(partResponse.status()).toBe(200);

    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await gotoAuthenticated(page, "/documentos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Central Documental" })).toBeVisible();
    const storageKey = uploadResumeStorageKey("e2e-user-a", TENANT_A);
    await page.evaluate(
      ({ key, uploadId, processId }) =>
        localStorage.setItem(key, JSON.stringify([{ uploadId, processId }])),
      { key: storageKey, uploadId: session.id, processId: CASE_A },
    );

    await reloadAuthenticated(page);
    await dismissFirstRunOverlays(page);
    await expect(page.getByText("Carregando permissões…", { exact: true })).toHaveCount(0, {
      timeout: 15_000,
    });
    await page.getByRole("button", { name: "Enviar documento", exact: true }).click();
    const resumeButton = page.getByRole("button", { name: "Selecionar arquivo para retomar" });
    await expect(resumeButton).toBeVisible({ timeout: 15_000 });
    await resumeButton.click();
    await page.locator("#document-file").setInputFiles({
      name: fileName,
      mimeType: "application/pdf",
      buffer: pdfBytes,
    });

    const retriedParts: string[] = [];
    page.on("request", (request) => {
      if (
        request.method() === "PUT" &&
        request.url().includes(`/api/v1/uploads/${session.id}/parts/`)
      ) {
        retriedParts.push(request.url());
      }
    });
    const completion = page.waitForResponse(
      (response) => response.request().method() === "POST" && response.url().endsWith("/complete"),
      { timeout: 20_000 },
    );
    await page.getByRole("button", { name: "Retomar envio", exact: true }).click();
    const completedResponse = await completion;
    expect(completedResponse.status()).toBe(200);
    const completed = await completedResponse.json();
    expect(completed.state).toBe("completed");
    expect(completed.size_bytes).toBe(pdfBytes.length);
    expect(retriedParts).toEqual([]);
    await expect(resumeButton).toHaveCount(0);
    expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBeNull();
  });

  test("mantém a Sala de debate sem execução simulada", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, ["settings.view", "process.view"]);
    await gotoAuthenticated(page, "/debate");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Sala de debate" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Motor de debate não verificado")).toBeVisible();
    await expect(page.getByText(/não simula rodadas e não consome tokens/)).toBeVisible();
  });

  test("mantém minutas e fila bloqueadas sem contrato de decisão humana", async ({ page }) => {
    const queueRequests: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === "/api/v1/aprovacoes/fila")
        queueRequests.push(request.url());
    });
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A, ["settings.view", "draft.view"]);
    await gotoAuthenticated(page, "/pecas-juridicas");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Minutas jurídicas", exact: true })).toBeVisible(
      {
        timeout: 15_000,
      },
    );
    await expect(page.getByText(/Minutas e Aprovações indisponíveis neste ambiente/)).toBeVisible();
    await expect(page.getByText(/Nenhuma minuta final, aprovação ou exportação/)).toBeVisible();
    await expect(page.getByRole("button", { name: /aprovar|exportar/i })).toHaveCount(0);

    await gotoAuthenticated(page, "/aprovacoes");
    await expect(
      page.getByRole("heading", { name: "Fila de aprovação", level: 1, exact: true }),
    ).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/Nenhuma minuta final, aprovação ou exportação/)).toBeVisible();
    await expect(page.getByRole("button", { name: /aprovar|exportar/i })).toHaveCount(0);
    expect(queueRequests).toEqual([]);
  });

  test("mantém auditoria e configurações sem dados inventados", async ({ page }) => {
    await prepareAuthenticatedPage(page, "e2e-user-a", TENANT_A);
    await gotoAuthenticated(page, "/auditoria");
    await dismissFirstRunOverlays(page);

    await expect(page.getByRole("heading", { name: "Auditoria e privacidade" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Indisponível").first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: "Solicitar exportação" })).toBeDisabled();

    await gotoAuthenticated(page, "/configuracoes");
    await expect(page.getByRole("heading", { name: "Configurações" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Administração indisponível neste ambiente")).toBeVisible();
  });

  test.describe("matriz visual autenticada das telas do piloto", () => {
    test.setTimeout(360_000);

    for (const viewport of visualViewports) {
      test(`renderiza ${visualRoutes.length} telas em ${viewport.name} sem overflow, erros ou violações axe`, async ({
        page,
      }, testInfo) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        for (const route of visualRoutes) {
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
            });
            // A sessão do SDK fica em memória em cada página. Autentique a página
            // visual antes de navegar à rota protegida.
            await gotoAuthenticated(visualPage, route.path);
            await expect(visualPage.getByText(/Carregando permissões(?:…|\.\.\.)/)).toHaveCount(0, {
              timeout: 30_000,
            });
            await expect(visualPage.getByText(/Validando permissão para/)).toHaveCount(0, {
              timeout: 30_000,
            });
            await expect(
              visualPage.getByRole("heading", { name: route.heading, level: 1, exact: true }),
            ).toBeVisible({ timeout: 30_000 });
            await expect(visualPage.getByText(route.readyText, { exact: false })).toBeVisible({
              timeout: 30_000,
            });
            await visualPage.waitForFunction(
              ({ expectedText }) => {
                const target = window as typeof window & { __dz23VisualStableSince?: number };
                const bodyText = document.body.innerText;
                const h1 = document.querySelector("h1");
                const ready =
                  !bodyText.includes("Carregando área segura…") &&
                  !bodyText.includes("Carregando permissões…") &&
                  Boolean(h1?.getClientRects().length) &&
                  (!expectedText || bodyText.includes(expectedText));

                if (!ready) {
                  delete target.__dz23VisualStableSince;
                  return false;
                }

                target.__dz23VisualStableSince ??= performance.now();
                return performance.now() - target.__dz23VisualStableSince >= 500;
              },
              { expectedText: typeof route.readyText === "string" ? route.readyText : null },
              { timeout: 15_000, polling: "raf" },
            );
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

            const axeResults = await new AxeBuilder({ page: visualPage }).analyze();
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
            });
          } finally {
            await visualPage.close();
          }
        }
      });
    }
  });
});
