import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-13 superfícies legadas sem estética SaaS genérica", () => {
  it("editorializa integrações e relatórios sem prometer operação", () => {
    const googlePage = read("src/modules/integrations/pages/GoogleIntegrationsPage.tsx");
    const googleCentral = read("src/modules/integrations/components/GoogleWorkspaceCentral.tsx");
    const reports = read("src/modules/reports/pages/ReportsPage.tsx");

    expect(googlePage).toContain("Integrações / custódia de acesso");
    expect(googlePage).toContain("rounded-none border-b");
    expect(googlePage).not.toContain("rounded-2xl");
    expect(googleCentral).toContain("Conexão autorizada");
    expect(googleCentral).toContain("rounded-md shadow-none");
    expect(googleCentral).not.toContain("animate-in fade-in");
    expect(reports).toContain("Governança / leitura operacional");
    expect(reports).toContain("rounded-none border-b");
    expect(reports).not.toContain("animate-in fade-in");
    expect(reports).not.toContain("rounded-2xl");
  });

  it("remove gradientes, badges promocionais e movimento de catálogo do marketplace", () => {
    const marketplace = read("src/modules/marketplace/pages/MarketplacePage.tsx");
    const plans = read("src/routes/planos.tsx");

    expect(marketplace).toContain("Biblioteca / modelos de trabalho");
    expect(marketplace).toContain("Materiais para adaptação ao fluxo do escritório");
    expect(marketplace).toContain("Marketplace indisponível neste ambiente");
    expect(marketplace).toContain("contrato FastAPI tenant-scoped");
    expect(marketplace).not.toContain("supabase");
    expect(marketplace).not.toContain("useMarketplace");
    expect(marketplace).not.toContain("handleInstall");
    expect(marketplace).not.toContain("company_id");
    expect(marketplace).not.toContain("bg-gradient-to-r");
    expect(marketplace).not.toContain("animate-bounce");
    expect(marketplace).not.toContain("Viral");
    expect(marketplace).not.toContain("IA Sofia");
    expect(plans).toContain('redirect({ to: "/precos", replace: true, statusCode: 301 })');
    expect(read("src/routes/precos.tsx")).toContain("Preços em definição");
    expect(plans).not.toContain("scale-105");
    expect(plans).not.toContain("bg-gradient-to-b");
  });
});
