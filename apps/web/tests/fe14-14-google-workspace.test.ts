import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-14-14 — Google Workspace fail-closed", () => {
  it("não consulta Supabase diretamente durante o carregamento da rota", () => {
    const route = source("src/routes/configuracoes/google-workspace/index.tsx");

    expect(route).not.toContain("@/integrations/supabase/client");
    expect(route).not.toMatch(/supabase\s*\.auth/);
    expect(route).not.toContain("beforeLoad");
  });

  it("mantém OAuth e integrações dependentes explicitamente indisponíveis", () => {
    const page = source("src/modules/integrations/pages/GoogleIntegrationsPage.tsx");
    const central = source("src/modules/integrations/components/GoogleWorkspaceCentral.tsx");

    expect(page).toContain("OAuth indisponível");
    expect(page).toMatch(/TabsTrigger[\s\S]*value=\"calendar\"[\s\S]*disabled/);
    expect(page).toMatch(/TabsTrigger[\s\S]*value=\"contacts\"[\s\S]*disabled/);
    expect(page).toMatch(/TabsTrigger[\s\S]*value=\"drive\"[\s\S]*disabled/);
    expect(page).toMatch(/TabsTrigger[\s\S]*value=\"gmail\"[\s\S]*disabled/);
    expect(central).toContain("Integração indisponível");
    expect(central).toMatch(/disabled[\s\S]*Conectar — indisponível/);
    expect(central).toContain("A interface não confirma, armazena ou simula tokens do Google");
  });

  it("mantém uma única fonte de aviso de indisponibilidade na página", () => {
    const route = source("src/routes/configuracoes/google-workspace/index.tsx");
    const page = source("src/modules/integrations/pages/GoogleIntegrationsPage.tsx");

    expect(route).not.toContain("IntegrationDisabledBanner");
    expect(route).not.toContain("Integração Google Workspace em configuração");
    expect(page).toContain("IntegrationUnavailableNotice");
  });
});
