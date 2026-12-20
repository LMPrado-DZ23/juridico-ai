import { createHmac } from "node:crypto";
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
});
