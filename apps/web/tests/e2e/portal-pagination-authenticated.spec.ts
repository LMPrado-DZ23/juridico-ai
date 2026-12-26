import { createHmac } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

test.skip(
  process.env.E2E_AUTHENTICATED !== "1",
  "Executado somente com o harness autenticado e dados sintéticos do E2E.",
);

const SUPABASE_STORAGE_KEY = "sb-example-auth-token";
const JWT_SECRET = process.env.DZ23_JWT_SECRET ?? "e2e-only-secret-that-is-long-enough-123456";
const ISSUER = process.env.DZ23_JWT_ISSUER ?? "https://issuer.test";
const AUDIENCE = process.env.DZ23_JWT_AUDIENCE ?? "juridico-ai-api";
const TENANT_A = process.env.DZ23_E2E_TENANT_A ?? "00000000-0000-4000-8000-0000000000a1";
const USER_A = "e2e-portal-user-a";
const PAGE_SIZE = 20;
const PROCESS_ID_PREFIX = "10000000-0000-4000-8000-0000000000";

type SyntheticProcess = {
  id: string;
  title: string;
  process_number: string | null;
  court: string | null;
  court_branch: string | null;
  status: "active";
  priority: string | null;
  created_at: string;
  updated_at: string;
};

type PortalRequest = {
  url: string;
  method: string;
  postData: string | null;
  authorization: string | null;
};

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
      scope: "portal:read",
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

function syntheticProcess(index: number): SyntheticProcess {
  const suffix = String(index).padStart(2, "0");
  return {
    id: `${PROCESS_ID_PREFIX}${suffix}`,
    title: `Processo sintético ${suffix}`,
    process_number: null,
    court: "Tribunal sintético",
    court_branch: null,
    status: "active",
    priority: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: `2026-01-0${index <= 9 ? index : 1}T00:00:00Z`,
  };
}

async function prepareAuthenticatedPage(page: Page) {
  const accessToken = token(USER_A, TENANT_A);

  await page.route("**/rest/v1/**", async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith("/users")) {
      await route.fulfill({
        status: 200,
        contentType: "application/vnd.pgrst.object+json",
        headers: { "Content-Range": "0-0/1" },
        body: JSON.stringify({
          id: USER_A,
          // O tenant da prova vem exclusivamente do JWT sintético; manter o
          // perfil sem empresa evita que o harness limpe o cache ao trocar de
          // perfil durante a inicialização.
          company_id: null,
          role_id: "e2e-role-portal",
          role: { id: "e2e-role-portal", name: "CLIENTE_PORTAL" },
        }),
      });
      return;
    }
    if (pathname.endsWith("/role_permissions")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{ permissions: { name: "settings.view" } }]),
      });
      return;
    }
    if (pathname.endsWith("/feature_flags")) {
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
    ({ key, accessToken: sessionToken, subject }) => {
      const expiresAt = Math.floor(Date.now() / 1000) + 900;
      // O teste avalia a rota Portal, não o primeiro acesso. Remova overlays
      // opcionais do caminho para que eles não interceptem os controles da
      // paginação nem alterem a evidência visual do estado testado.
      localStorage.setItem("dz23_onboarding_done_v1", "1");
      localStorage.setItem("dz23_cookie_consent_v1", "rejected");
      localStorage.setItem(
        key,
        JSON.stringify({
          access_token: sessionToken,
          token_type: "bearer",
          expires_in: 900,
          expires_at: expiresAt,
          refresh_token: `e2e-refresh-${subject}`,
          user: {
            id: subject,
            aud: "authenticated",
            role: "authenticated",
            email: `${subject}@e2e.invalid`,
            app_metadata: {},
            user_metadata: {},
          },
        }),
      );
    },
    { key: SUPABASE_STORAGE_KEY, accessToken, subject: USER_A },
  );
}

async function dismissFirstRunOverlays(page: Page) {
  const skipTour = page.getByRole("button", { name: "Pular tour", exact: true });
  if (await skipTour.count()) {
    await expect(skipTour).toBeVisible();
    await skipTour.click();
  }

  const rejectCookies = page.getByRole("button", { name: "Rejeitar", exact: true });
  if (await rejectCookies.count()) {
    await expect(rejectCookies).toBeVisible();
    await rejectCookies.click();
  }
}

function installRuntimeMonitors(page: Page) {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const failedResponses: string[] = [];
  const failedRequests: string[] = [];
  const serverErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      failedResponses.push(`${response.status()} ${response.url()}`);
    }
    if (response.status() >= 500) {
      serverErrors.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("requestfailed", (request) => {
    failedRequests.push(
      `${request.method()} ${request.url()} — ${request.failure()?.errorText ?? "falha de transporte"}`,
    );
  });
  return { pageErrors, consoleErrors, failedResponses, failedRequests, serverErrors };
}

async function fulfillPortalProcesses(route: Route, items: SyntheticProcess[], total: number) {
  await route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ items, total }),
  });
}

function assertAuthenticatedPortalRequests(requests: PortalRequest[]) {
  expect(requests.length).toBeGreaterThan(0);
  for (const request of requests) {
    const url = new URL(request.url);
    expect(request.method).toBe("GET");
    expect(url.searchParams.has("tenant_id")).toBe(false);
    expect(url.searchParams.has("client_id")).toBe(false);
    expect(request.url).not.toContain("tenant_id");
    expect(request.url).not.toContain("client_id");
    expect(request.postData).toBeNull();
    expect(request.authorization).toMatch(/^Bearer\s+.+/);
  }
}

test.describe("Portal autenticado — navegação paginada", () => {
  test.setTimeout(60_000);

  test("prova anterior e próxima com consultas limit/offset sem tenant_id ou client_id", async ({
    page,
  }, testInfo) => {
    const runtime = installRuntimeMonitors(page);
    const requests: PortalRequest[] = [];
    const firstPage = Array.from({ length: PAGE_SIZE }, (_, index) => syntheticProcess(index + 1));
    const secondPage = [syntheticProcess(21)];

    await prepareAuthenticatedPage(page);
    await page.route("**/api/v1/portal/processos*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      requests.push({
        url: request.url(),
        method: request.method(),
        postData: request.postData(),
        authorization: await request.headerValue("authorization"),
      });

      const offset = url.searchParams.get("offset");
      if (offset === "0") {
        await fulfillPortalProcesses(route, firstPage, 21);
        return;
      }
      if (offset === "20") {
        await fulfillPortalProcesses(route, secondPage, 21);
        return;
      }
      await route.fulfill({ status: 400, contentType: "application/json", body: "{}" });
    });

    await page.goto("/portal-cliente/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Meus Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Processo sintético 01")).toBeVisible();
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(axeResults.violations).toEqual([]);

    await page.getByRole("button", { name: "Ir para a próxima página" }).click();
    await expect(page.getByText("Processo sintético 21")).toBeVisible();
    await expect(page.getByText("Processo sintético 01")).toHaveCount(0);
    await expect(page.getByText("Página 2 de 2")).toBeVisible();

    await page.getByRole("button", { name: "Ir para a página anterior" }).click();
    await expect(page.getByText("Processo sintético 01")).toBeVisible();
    await expect(page.getByText("Processo sintético 21")).toHaveCount(0);
    await expect(page.getByText("Página 1 de 2")).toBeVisible();

    assertAuthenticatedPortalRequests(requests);
    expect(requests.map(({ url }) => new URL(url).searchParams.get("offset"))).toEqual(["0", "20"]);
    expect(runtime.pageErrors).toEqual([]);
    expect(runtime.consoleErrors).toEqual([]);
    expect(runtime.failedResponses).toEqual([]);
    expect(runtime.failedRequests).toEqual([]);
    expect(runtime.serverErrors).toEqual([]);
    await page.screenshot({
      path: testInfo.outputPath("portal-pagination-page-1.png"),
      fullPage: true,
    });
  });

  test("exibe página vazia quando o conjunto muda depois da primeira página", async ({
    page,
  }, testInfo) => {
    const runtime = installRuntimeMonitors(page);
    const requests: PortalRequest[] = [];
    let firstPageServed = false;

    await prepareAuthenticatedPage(page);
    await page.route("**/api/v1/portal/processos*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      requests.push({
        url: request.url(),
        method: request.method(),
        postData: request.postData(),
        authorization: await request.headerValue("authorization"),
      });

      if (url.searchParams.get("offset") === "0") {
        firstPageServed = true;
        await fulfillPortalProcesses(
          route,
          Array.from({ length: PAGE_SIZE }, (_, index) => syntheticProcess(index + 1)),
          21,
        );
        return;
      }

      // Dado sintético: entre as duas requisições, o 21º processo deixou de estar publicado.
      if (url.searchParams.get("offset") === "20" && firstPageServed) {
        await fulfillPortalProcesses(route, [], 21);
        return;
      }

      await route.fulfill({ status: 400, contentType: "application/json", body: "{}" });
    });

    await page.goto("/portal-cliente/processos");
    await dismissFirstRunOverlays(page);
    await expect(page.getByRole("heading", { name: "Meus Processos" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Processo sintético 01")).toBeVisible();

    await page.getByRole("button", { name: "Ir para a próxima página" }).click();
    await expect(page.getByRole("status")).toContainText("Nenhum processo nesta página");
    await expect(page.getByText("A lista mudou enquanto você navegava.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ir para a última página" })).toBeVisible();
    await expect(page.getByText("Processo sintético 01")).toHaveCount(0);

    assertAuthenticatedPortalRequests(requests);
    expect(requests.map(({ url }) => new URL(url).searchParams.get("offset"))).toEqual(["0", "20"]);
    expect(runtime.pageErrors).toEqual([]);
    expect(runtime.consoleErrors).toEqual([]);
    expect(runtime.failedResponses).toEqual([]);
    expect(runtime.failedRequests).toEqual([]);
    expect(runtime.serverErrors).toEqual([]);
    await page.screenshot({
      path: testInfo.outputPath("portal-pagination-empty-page.png"),
      fullPage: true,
    });
  });
});

const AUTHENTICATED_VIEWPORTS = [
  { name: "desktop", width: 1280, height: 720 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

for (const viewport of AUTHENTICATED_VIEWPORTS) {
  test.describe(`Portal autenticado — viewport ${viewport.name}`, () => {
    test.setTimeout(60_000);

    test(`renderiza o Portal em ${viewport.width}x${viewport.height} sem erros de runtime`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      const runtime = installRuntimeMonitors(page);
      const requests: PortalRequest[] = [];
      const items = Array.from({ length: PAGE_SIZE }, (_, index) => syntheticProcess(index + 1));

      await prepareAuthenticatedPage(page);
      await page.route("**/api/v1/portal/processos*", async (route) => {
        const request = route.request();
        requests.push({
          url: request.url(),
          method: request.method(),
          postData: request.postData(),
          authorization: await request.headerValue("authorization"),
        });
        await fulfillPortalProcesses(route, items, items.length);
      });

      await page.goto("/portal-cliente/processos");
      await dismissFirstRunOverlays(page);
      await expect(page.getByRole("heading", { name: "Meus Processos" })).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByRole("table")).toBeVisible();
      await expect(page.getByText("Processo sintético 01")).toBeVisible();
      await expect(
        page.getByRole("main").getByText(/20 processos .* contrato do Portal/),
      ).toBeVisible();

      const layout = await page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      }));
      expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 1);

      await page.screenshot({
        path: testInfo.outputPath(
          `portal-authenticated-${viewport.name}-${viewport.width}x${viewport.height}.png`,
        ),
        fullPage: true,
      });

      assertAuthenticatedPortalRequests(requests);
      expect(runtime.pageErrors).toEqual([]);
      expect(runtime.consoleErrors).toEqual([]);
      expect(runtime.failedResponses).toEqual([]);
      expect(runtime.failedRequests).toEqual([]);
      expect(runtime.serverErrors).toEqual([]);

      const axeResults = await new AxeBuilder({ page }).analyze();
      await testInfo.attach(`axe-${viewport.name}-${viewport.width}x${viewport.height}.json`, {
        body: JSON.stringify(axeResults, null, 2),
        contentType: "application/json",
      });
      expect(axeResults.violations).toEqual([]);
    });
  });
}
