import { createHmac } from "node:crypto";
// Transporte sintético exclusivo deste teste. Não comprova API, RLS ou homologação.
import { expect, test, type Page, type Route } from "@playwright/test";
import {
  dismissFirstRunOverlays,
  gotoAuthenticated,
  installAuthenticatedSession,
} from "./authenticated-session-harness";

const subject = "00000000-0000-4000-8000-0000000000a2";
const company = "00000000-0000-4000-8000-0000000000a1";
const caseId = "00000000-0000-4000-8000-0000000000c1";
const sample = {
  id: caseId,
  title: "Caso sintético W-1",
  status: "active",
  created_at: "2026-01-01T00:00:00Z",
};
type Scenario = { caseStatus: number; permissions: string[]; empty?: boolean };

function syntheticToken() {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const payload = encode({
    sub: subject,
    tenant_id: company,
    iat: now,
    exp: now + 3600,
    aal: "aal1",
    iss: "https://issuer.test",
    aud: "juridico-ai-api",
    scope: "casos:read",
  });
  const input = encode({ alg: "HS256", typ: "JWT" }) + "." + payload;
  const signature = createHmac("sha256", "synthetic-w1-fixture-only")
    .update(input)
    .digest("base64url");
  return input + "." + signature;
}

async function prepare(page: Page, scenario: Scenario) {
  // Toda chamada de API é interceptada. Operações não descritas falham fechadas.
  const reply = async (route: Route, status: number, json: unknown) => {
    await route.fulfill({
      status,
      json,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "*",
        "access-control-allow-methods": "GET, POST, OPTIONS",
      },
    });
  };
  await page.context().route("**/api/v1/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return reply(route, 204, null);
    const path = new URL(request.url()).pathname;
    if (request.method() === "GET" && path === "/api/v1/casos")
      return reply(
        route,
        scenario.caseStatus,
        scenario.caseStatus === 200
          ? { items: scenario.empty ? [] : [sample], total: scenario.empty ? 0 : 1 }
          : {},
      );
    if (request.method() === "GET" && path === "/api/v1/casos/" + caseId)
      return reply(route, scenario.caseStatus, scenario.caseStatus === 200 ? sample : {});
    if (request.method() === "GET" && path === "/api/v1/usuarios/responsaveis")
      return reply(route, 200, []);
    return reply(route, 503, {});
  });
  // Impede que dependências legadas não previstas alcancem um serviço externo.
  await page.context().route("**/rest/v1/**", (route) => reply(route, 503, {}));
  await installAuthenticatedSession(page, {
    subject,
    tenantId: company,
    accessToken: syntheticToken(),
    permissions: scenario.permissions,
  });
  await gotoAuthenticated(page, "/processos");
  await expect(page.getByRole("heading", { name: "Processos", exact: true })).toBeVisible();
  await dismissFirstRunOverlays(page);
}

async function navigate(page: Page, path: string) {
  await page.evaluate((target) => {
    window.history.pushState({}, "", target);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
}

export function registerW1PilotSurfaces() {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test.describe("W-1 " + viewport.width + "px", () => {
      test.use({ viewport });
      test.skip(({ browserName }) => browserName !== "chromium", "Matriz focal em Chromium.");

      test("navega pelas nove superfícies com respostas sintéticas e estados honestos", async ({
        page,
      }) => {
        test.setTimeout(90_000);
        await prepare(page, {
          caseStatus: 200,
          permissions: ["process.view", "draft.view", "settings.view"],
        });
        await test.step("Lista de casos e abertura do caso", async () => {
          await expect(page.getByRole("heading", { name: "Processos", exact: true })).toBeVisible();
          await expect(page.getByText(sample.title, { exact: true })).toBeVisible();
          await page.getByText(sample.title, { exact: true }).click();
          await expect(page.getByRole("heading", { name: sample.title })).toBeVisible();
        });
        await test.step("Inventário", async () => {
          await page.getByRole("tab", { name: "Inventário" }).click();
          await expect(
            page.getByRole("heading", { name: "Inventário por arquivo e por página" }),
          ).toBeVisible();
          await expect(page.getByText("Inventário indisponível")).toBeVisible();
        });
        await test.step("Matriz de provas", async () => {
          await page.getByRole("tab", { name: "Provas" }).click();
          await expect(page.getByText("Matriz alegação × prova")).toBeVisible();
          await expect(page.getByText("Matriz indisponível")).toBeVisible();
        });
        await test.step("Sala de debate", async () => {
          await page.getByRole("tab", { name: "Debate" }).click();
          await expect(page.getByText("Debate planejado, ainda não homologado")).toBeVisible();
        });
        await test.step("Editor", async () => {
          await navigate(page, "/pecas-juridicas");
          await expect(
            page.getByRole("heading", { name: "Minutas jurídicas", level: 1, exact: true }),
          ).toBeVisible();
          await expect(page.getByText("Preparação protegida")).toBeVisible();
        });
        await test.step("Fila de aprovação", async () => {
          await navigate(page, "/aprovacoes");
          await expect(
            page.getByRole("heading", { name: "Fila de aprovação", level: 1, exact: true }),
          ).toBeVisible();
          await expect(page.getByText("Critérios da fila")).toBeVisible();
        });
        await test.step("Administração", async () => {
          await navigate(page, "/configuracoes");
          await expect(
            page.getByRole("heading", { name: "Configurações", exact: true }),
          ).toBeVisible();
          await expect(page.getByText("Administração indisponível neste ambiente")).toBeVisible();
        });
        await test.step("Auditoria", async () => {
          await navigate(page, "/auditoria");
          await expect(
            page.getByRole("heading", { name: "Auditoria e privacidade" }),
          ).toBeVisible();
        });
      });

      test("mostra lista vazia, recupera falha e informa debate offline", async ({
        page,
        context,
      }) => {
        test.setTimeout(90_000);
        const scenario: Scenario = { caseStatus: 200, empty: true, permissions: ["process.view"] };
        await prepare(page, scenario);
        await expect(page.getByText("Nenhum processo autorizado foi encontrado.")).toBeVisible();
        scenario.caseStatus = 503;
        // A falha é aplicada à consulta de detalhe antes da tentativa de recuperação.
        await navigate(page, "/processos/" + caseId);
        await expect(page.getByRole("heading", { name: "Detalhes indisponíveis" })).toBeVisible();
        scenario.caseStatus = 200;
        scenario.empty = false;
        await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
        await expect(page.getByRole("heading", { name: sample.title })).toBeVisible();
        // Abra o painel enquanto a rede está disponível para exercitar
        // a transição de conectividade com o componente já montado.
        await page.getByRole("tab", { name: "Debate" }).click();
        await expect(page.getByText("Debate planejado, ainda não homologado")).toBeVisible();
        await page.evaluate(
          () =>
            new Promise<void>((resolve) => {
              requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
            }),
        );
        await context.setOffline(true);
        try {
          await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
          await page.evaluate(() => window.dispatchEvent(new Event("offline")));
          await expect(page.getByText("Debate indisponível sem conexão")).toBeVisible();
        } finally {
          await context.setOffline(false);
          await page.evaluate(() => window.dispatchEvent(new Event("online")));
        }
      });
      test("distingue recusa de acesso e falha de serviço", async ({ page }) => {
        test.setTimeout(90_000);
        const scenario = { caseStatus: 403, permissions: [] as string[] };
        await prepare(page, scenario);
        await expect(
          page.getByRole("alert").getByText("Você não tem permissão para consultar esta lista."),
        ).toBeVisible();
        await navigate(page, "/aprovacoes");
        await expect(
          page.getByText("Você não possui permissão para acessar Minutas e Aprovações."),
        ).toBeVisible();
        await navigate(page, "/configuracoes");
        await expect(page.getByRole("heading", { name: "Configurações", exact: true })).toHaveCount(
          0,
        );
        scenario.caseStatus = 503;
        await navigate(page, "/processos/" + caseId);
        await expect(page.getByRole("heading", { name: "Detalhes indisponíveis" })).toBeVisible({
          timeout: 20000,
        });
        await expect(
          page.getByText("Não foi possível carregar os dados deste caso."),
        ).toBeVisible();
      });
    });
  }
}
