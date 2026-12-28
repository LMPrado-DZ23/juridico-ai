import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-14-14 — fronteira fail-closed do Google Workspace", () => {
  it("mantém a rota sem importação ou uso direto do Supabase", () => {
    const route = source("src/routes/configuracoes/google-workspace/index.tsx");

    expect(route).not.toMatch(/from\s+["']@\/integrations\/supabase\/client["']/);
    expect(route).not.toMatch(/\bsupabase\s*\./);
    expect(route).not.toContain("company_id");
  });

  it("mantém a central com aviso explícito de indisponibilidade e sem simulação", () => {
    const page = source("src/modules/integrations/pages/GoogleIntegrationsPage.tsx");
    const central = source("src/modules/integrations/components/GoogleWorkspaceCentral.tsx");

    expect(page).toContain("IntegrationUnavailableNotice");
    expect(page).toContain("O conector Google OAuth ainda não está disponível neste ambiente");
    expect(page).toMatch(/Nenhum token ou sincronização é\s+simulado/);
    expect(central).toContain("Integração indisponível");
    expect(central).toContain("Nenhuma conexão, permissão ou token é simulado pela interface");
    expect(central).toContain("Conectar — indisponível");
  });

  it("mantém todas as ações de conexão desabilitadas", () => {
    const central = source("src/modules/integrations/components/GoogleWorkspaceCentral.tsx");
    const connectionCards = central.match(/aria-label={`Conectar \$\{integration\.name\} indisponível`}/g);

    expect(connectionCards).toHaveLength(1);
    expect(central).toMatch(/<Button[\s\S]*?disabled[\s\S]*?aria-label={`Conectar \$\{integration\.name\} indisponível`}/);
    expect(central).not.toMatch(/onClick\s*=\s*\{[^}]*googleAuth|googleAuth[^}]*onClick/);
    expect(central).not.toMatch(/onClick\s*=\s*\{[^}]*connect|connect[^}]*onClick/);
  });
});
