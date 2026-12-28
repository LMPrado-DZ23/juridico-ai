import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { googleAuthService } from "../src/modules/integrations/services/google-auth";
import {
  GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE,
  GoogleIntegrationUnavailableError,
  googleCalendarService,
} from "../src/modules/integrations/services/googleCalendarService";
import { googleContactsService } from "../src/modules/integrations/services/googleContactsService";
import { googleDriveService } from "../src/modules/integrations/services/googleDriveService";
import { gmailService } from "../src/modules/integrations/services/gmailService";
import { GOOGLE_API_ENDPOINTS } from "../src/integrations/google/google-api-client";
import {
  GoogleIntegrationStatusSchema,
  GoogleIntegrationStatusResponseSchema,
  GoogleMutationResponseSchema,
  GoogleOAuthCallbackResponseSchema,
  GoogleOAuthStartResponseSchema,
} from "../src/integrations/google/google-contracts";
import {
  GOOGLE_INTEGRATION_STATUSES,
  GOOGLE_STATUS_LABELS,
} from "../src/integrations/google/google-status";

type GoogleEndpoint = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  dependency: "backend OAuth autorizado";
};

const GOOGLE_ENDPOINTS: readonly GoogleEndpoint[] = [
  { method: "GET", path: "/api/v1/auth/google/start", dependency: "backend OAuth autorizado" },
  {
    method: "GET",
    path: "/api/v1/auth/google/callback",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/auth/google/disconnect",
    dependency: "backend OAuth autorizado",
  },
  { method: "GET", path: "/api/v1/auth/session", dependency: "backend OAuth autorizado" },
  { method: "POST", path: "/api/v1/auth/refresh", dependency: "backend OAuth autorizado" },
  {
    method: "GET",
    path: "/api/v1/integrations/google/status",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/connect",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/disconnect",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/revoke",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/scopes",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/audit",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/calendar/calendars",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/calendar/events",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/calendar/events",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "PATCH",
    path: "/api/v1/integrations/google/calendar/events/:id",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "DELETE",
    path: "/api/v1/integrations/google/calendar/events/:id",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/calendar/sync-settings",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "PATCH",
    path: "/api/v1/integrations/google/calendar/sync-settings",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/calendar/sync",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/gmail/threads",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/gmail/messages/:id",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/gmail/send",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/gmail/sync",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/drive/files",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/drive/files/:id",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/drive/import",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/drive/sync",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "GET",
    path: "/api/v1/integrations/google/contacts",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/contacts/import",
    dependency: "backend OAuth autorizado",
  },
  {
    method: "POST",
    path: "/api/v1/integrations/google/contacts/sync",
    dependency: "backend OAuth autorizado",
  },
];

const GOOGLE_STATES = [
  "indisponivel",
  "nao_conectado",
  "conectando",
  "conectado",
  "sincronizando",
  "sincronizado",
  "erro",
  "token_expirado",
  "revogado",
  "sem_permissao",
  "sessao_expirada",
] as const;

const source = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

function filesUnder(relativePath: string): string[] {
  const directory = resolve(process.cwd(), relativePath);
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const child = `${relativePath}/${entry.name}`;
    return entry.isDirectory() ? filesUnder(child) : [child];
  });
}

async function rejectsWithUnavailable(action: () => Promise<unknown>, integration?: string) {
  await expect(action()).rejects.toBeInstanceOf(GoogleIntegrationUnavailableError);
  await expect(action()).rejects.toThrow(
    integration
      ? `[${integration}] ${GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE}`
      : GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE,
  );
}

describe("preparação Google — contratos e fail-closed", () => {
  it("mantém todos os endpoints previstos como dependências explícitas do backend", () => {
    expect(GOOGLE_ENDPOINTS).toHaveLength(30);
    expect(new Set(GOOGLE_ENDPOINTS.map(({ path }) => path)).size).toBe(27);
    expect(
      GOOGLE_ENDPOINTS.every(({ dependency }) => dependency === "backend OAuth autorizado"),
    ).toBe(true);
    expect(
      GOOGLE_ENDPOINTS.every(({ path }) => path.startsWith("/api/v1/") && !path.includes("?")),
    ).toBe(true);
    expect(
      GOOGLE_ENDPOINTS.some(({ method, path }) => method === "POST" && path.endsWith("/send")),
    ).toBe(true);
    expect(
      GOOGLE_ENDPOINTS.some(
        ({ method, path }) => method === "DELETE" && path.includes("/events/:id"),
      ),
    ).toBe(true);

    const declaredPaths = new Set(Object.values(GOOGLE_API_ENDPOINTS));
    for (const { path } of GOOGLE_ENDPOINTS) {
      expect(declaredPaths).toContain(path.replace(/\/:\w+$/, ""));
    }
  });

  it("define os estados mínimos de OAuth, conexão, sincronização e sessão", () => {
    expect(GOOGLE_INTEGRATION_STATUSES).toEqual(
      expect.arrayContaining([
        "indisponivel",
        "nao_conectado",
        "conectando",
        "conectado",
        "sincronizando",
        "sincronizado",
        "erro",
        "token_expirado",
        "revogado",
        "sem_permissao",
        "sessao_expirada",
      ]),
    );
    expect(GOOGLE_INTEGRATION_STATUSES).toHaveLength(11);
    expect(GOOGLE_STATES).toEqual(GOOGLE_INTEGRATION_STATUSES);
    expect(Object.keys(GOOGLE_STATUS_LABELS)).toEqual([...GOOGLE_INTEGRATION_STATUSES]);
    expect(Object.values(GOOGLE_STATUS_LABELS).every((label) => /[A-Za-zÀ-ÿ]/.test(label))).toBe(
      true,
    );
  });

  it("valida respostas de OAuth e integração sem aceitar estrutura incompleta", () => {
    expect(
      GoogleOAuthStartResponseSchema.safeParse({
        authorization_url: "https://accounts.google.com/o/oauth2/v2/auth",
        state: "estado-sintetico-com-mais-de-dezesseis",
      }).success,
    ).toBe(true);
    expect(
      GoogleOAuthStartResponseSchema.safeParse({
        authorization_url: "javascript:nao-permitido",
        state: "curto",
      }).success,
    ).toBe(false);
    expect(
      GoogleOAuthCallbackResponseSchema.safeParse({
        status: "conectado",
        redirect_to: "/configuracoes/google-workspace",
      }).success,
    ).toBe(true);
    expect(
      GoogleIntegrationStatusResponseSchema.safeParse({
        status: "indisponivel",
        account_email: null,
        connected_at: null,
        last_sync_at: null,
        expires_at: null,
        revoked_at: null,
        granted_scopes: [],
        missing_scopes: ["calendar.readonly"],
        tenant_source: "IDENTIDADE_AUTENTICADA",
        message: "Integração indisponível até o backend OAuth autorizado responder.",
      }).success,
    ).toBe(true);
    expect(
      GoogleIntegrationStatusResponseSchema.safeParse({
        status: "conectado",
        account_email: "conta-sintetica@exemplo.invalid",
        connected_at: "2026-01-01T00:00:00.000Z",
        last_sync_at: null,
        expires_at: null,
        revoked_at: null,
        granted_scopes: [],
        missing_scopes: [],
        tenant_source: "TENANT_RECEBIDO_DO_CLIENTE",
        message: null,
      }).success,
    ).toBe(false);
    expect(
      GoogleMutationResponseSchema.safeParse({
        accepted: true,
        operation_id: "11111111-1111-4111-8111-111111111111",
        status: "sincronizado",
        message: "Sincronização concluída.",
      }).success,
    ).toBe(true);
    expect(GoogleIntegrationStatusSchema.safeParse("nao_existe").success).toBe(false);
  });

  it("mantém o login Google honesto quando o backend ainda não existe", async () => {
    await expect(googleAuthService.getAuthUrl()).rejects.toThrow(
      "Integração Google Workspace em configuração. Disponível em breve.",
    );
    await expect(googleAuthService.handleCallback("codigo-sintetico")).rejects.toThrow(
      "Integração Google Workspace em configuração. Disponível em breve.",
    );
  });

  it("mantém Calendar, Gmail, Drive e Contacts bloqueados sem backend autorizado", async () => {
    await rejectsWithUnavailable(() => googleCalendarService.listEvents(), "Google Calendar");
    await rejectsWithUnavailable(() => gmailService.listEmails(), "Gmail");
    await rejectsWithUnavailable(() => googleDriveService.listFiles(), "Google Drive");
    await rejectsWithUnavailable(() => googleContactsService.listContacts(), "Google Contacts");
  });

  it("conserva textos e controles fail-closed em português brasileiro", () => {
    const page = source("src/modules/integrations/pages/GoogleIntegrationsPage.tsx");
    const central = source("src/modules/integrations/components/GoogleWorkspaceCentral.tsx");

    expect(page).toContain("OAuth indisponível");
    expect(page).toContain("backend autorizado");
    expect(page).toMatch(/Nenhum token ou sincronização é\s+simulado/);
    expect(central).toContain("Integração indisponível");
    expect(central).toContain(
      "A conexão só poderá ser exibida após resposta do backend OAuth autorizado.",
    );
    expect(central).toContain("A interface não confirma, armazena ou simula tokens do Google.");
    expect(page).not.toContain("OAuth 2.0 Ativo");
    expect(central).toContain(".getStatus()");
    expect(central).toContain("setStatus(response)");
    expect(central).toMatch(
      /const isConnected = currentStatus === "conectado" \|\| currentStatus === "sincronizado"/,
    );
  });

  it("recusa o retorno Google até existir OIDC e limpa a URL", () => {
    const callback = source("src/routes/auth/google-callback.tsx");
    const login = source("src/pages/auth/LoginPage.tsx");
    expect(callback).toContain('robots", content: "noindex, nofollow"');
    expect(callback).toContain("window.history.replaceState");
    expect(callback).toContain("Autorização Google indisponível");
    expect(callback).not.toContain("completeCallback");
    expect(callback).not.toContain("localStorage");
    expect(callback).not.toContain("sessionStorage");
    expect(login).toContain('aria-describedby="google-unavailable"');
    expect(login).not.toContain("googleOAuth.startLogin");
  });

  it("não deixa a futura camada Google armazenar segredo, token ou estado temporário no cliente", () => {
    const files = filesUnder("src/integrations/google");
    expect(files.length).toBeGreaterThan(0);
    const contents = files.map((file) => ({ file, text: source(file) }));
    const forbiddenPatterns = [
      /localStorage\s*\./i,
      /sessionStorage\s*\./i,
      /setTimeout\s*\(/i,
      /client[_-]?secret\s*[:=]/i,
      /service[_-]?role\s*[:=]/i,
      /(?:access|refresh)[_-]?token\s*[:=]/i,
      /(?:access|refresh)[_-]?token[=&]/i,
      /authorization\s*:\s*["'`]bearer\s+\$\{/i,
    ];

    for (const { file, text } of contents) {
      for (const pattern of forbiddenPatterns) {
        expect(text, `${file} contém padrão proibido ${pattern}`).not.toMatch(pattern);
      }
    }
  });

  it("não recebe tenant ou empresa de formulário, URL ou payload de integração", () => {
    const files = filesUnder("src/integrations/google");
    const forbiddenTenantSources =
      /(?:tenant|company)[_-]?id\s*[:=]|[?&](?:tenant|company)[_-]?id=/i;

    for (const file of files) {
      expect(source(file), `${file} não pode escolher a empresa no cliente`).not.toMatch(
        forbiddenTenantSources,
      );
    }
  });
});
