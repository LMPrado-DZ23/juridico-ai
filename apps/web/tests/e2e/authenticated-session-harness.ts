import { expect, errors, type Page } from "@playwright/test";

type SessionFixture = {
  subject: string;
  tenantId: string;
  accessToken: string;
  permissions: string[];
  role?: string;
};

// O SDK mantém a sessão em memória. Cada navegação de documento precisa passar
// pelo SDK antes de entrar na rota protegida, inclusive após recarga.
export async function installAuthenticatedSession(page: Page, fixture: SessionFixture) {
  const user = {
    id: fixture.subject,
    aud: "authenticated",
    role: "authenticated",
    email: `${fixture.subject}@e2e.invalid`,
    app_metadata: {},
    user_metadata: {},
  };
  const cors = {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
  };
  await page.route("**/auth/v1/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: cors });
    } else if (path.endsWith("/token")) {
      await route.fulfill({
        headers: cors,
        json: {
          access_token: fixture.accessToken,
          refresh_token: "synthetic-e2e-refresh",
          token_type: "bearer",
          expires_in: 900,
          user,
        },
      });
    } else if (path.endsWith("/user")) {
      await route.fulfill({ headers: cors, json: user });
    } else {
      await route.continue();
    }
  });
  // O perfil é um contrato separado do MCP exercitado no FastAPI real.
  await page.route("**/api/v1/usuarios/me", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: cors });
      return;
    }
    await route.fulfill({
      headers: cors,
      json: {
        id: fixture.subject,
        company_id: fixture.tenantId,
        role_id: "e2e-role",
        role: { name: fixture.role ?? "ADVOGADO" },
        permissions: fixture.permissions,
      },
    });
  });
}

export async function reloadAuthenticated(page: Page) {
  const target = new URL(page.url());
  await page.reload({ waitUntil: "domcontentloaded" });
  // A sessão em memória termina na recarga. Reautentique antes de verificar
  // a retomada dos dados que devem sobreviver à navegação.
  await gotoAuthenticated(page, `${target.pathname}${target.search}${target.hash}`);
}

export async function gotoAuthenticated(page: Page, path: string) {
  await page.goto("/");
  // Aguarde a hidratação do cabeçalho antes de alterar a rota no histórico.
  // O botão só é habilitado pelo efeito do componente no cliente.
  await page.waitForFunction(() => {
    const menu = document.querySelector('button[aria-label="Abrir menu"]');
    return menu instanceof HTMLButtonElement && !menu.disabled;
  });
  await page.evaluate(async () => {
    const modulePath = "/src/integrations/supabase/client.ts";
    const { supabase } = await import(/* @vite-ignore */ modulePath);
    const { error } = await supabase.auth.signInWithPassword({
      email: "synthetic@e2e.invalid",
      password: "synthetic-e2e-password",
    });
    if (error) throw new Error("Não foi possível iniciar a sessão sintética.");
  });
  await page.evaluate((target) => {
    window.history.pushState({}, "", target);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
}

// O tour aparece depois da validacao do perfil. Aguarde sua abertura antes
// de interagir com outros dialogos. O marcador existe apenas neste documento.
export async function dismissFirstRunOverlays(page: Page) {
  const tour = page.getByRole("button", { name: "Pular tour", exact: true });
  const handled = await page.evaluate(() => Reflect.get(window, "__e2eTourHandled") === true);
  if (handled && !(await tour.isVisible())) return;
  try {
    await tour.waitFor({ state: "visible", timeout: 5000 });
    await tour.click();
    await expect(tour).toBeHidden();
  } catch (error) {
    if (!(error instanceof errors.TimeoutError)) throw error;
    // Algumas rotas, como o portal, nao montam o tour.
    if (await tour.isVisible()) throw error;
  }
  await page.evaluate(() => Reflect.set(window, "__e2eTourHandled", true));
}
