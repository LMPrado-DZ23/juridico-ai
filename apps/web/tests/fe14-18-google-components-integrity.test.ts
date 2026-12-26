import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

const googleComponents = [
  "src/modules/integrations/components/GoogleCalendarSettings.tsx",
  "src/modules/integrations/components/GoogleContactsSettings.tsx",
  "src/modules/integrations/components/GoogleDriveSettings.tsx",
  "src/modules/integrations/components/GmailIntegrationsSettings.tsx",
];

const googleServices = [
  "src/modules/integrations/services/googleCalendarService.ts",
  "src/modules/integrations/services/googleContactsService.ts",
  "src/modules/integrations/services/googleDriveService.ts",
  "src/modules/integrations/services/gmailService.ts",
];

describe("FE-14-18 — componentes e serviços Google fail-closed", () => {
  it("não mantém controles mutáveis, toasts de sucesso ou dados fictícios nos componentes", () => {
    for (const file of googleComponents) {
      const content = source(file);

      expect(content).toContain("GoogleIntegrationUnavailable");
      expect(content).not.toMatch(
        /useQuery|useMutation|toast\.success|onCheckedChange|onClick|defaultChecked/,
      );
      expect(content).not.toMatch(
        /Mesclar|Ignorar|Responder|Vincular|Provisionar Pastas|Sincronizar Agora/,
      );
    }
  });

  it("não acessa Supabase nem aceita company_id client-side nos serviços", () => {
    for (const file of googleServices) {
      const content = source(file);

      expect(content).not.toMatch(/supabase|company_id|\.from\(|\.upsert\(/);
      expect(content).toContain("GoogleIntegrationUnavailableError");
      expect(content).toContain("Promise<never>");
    }
  });

  it("mantém a mensagem central de indisponibilidade e as abas bloqueadas", () => {
    const page = source("src/modules/integrations/pages/GoogleIntegrationsPage.tsx");
    const central = source("src/modules/integrations/components/GoogleWorkspaceCentral.tsx");

    expect(page).toContain("OAuth indisponível");
    expect(page).toMatch(/value="calendar" disabled/);
    expect(page).toMatch(/value="contacts" disabled/);
    expect(page).toMatch(/value="drive" disabled/);
    expect(page).toMatch(/value="gmail" disabled/);
    expect(central).toContain('role="status"');
    expect(central).toContain("Nenhum escopo OAuth está solicitado ou aprovado");
    expect(central).not.toMatch(/googleapis\.com\/auth|Escopos Solicitados/);
    expect(central).toContain("<h2");
    expect(central).not.toContain("<h1");
  });
});
