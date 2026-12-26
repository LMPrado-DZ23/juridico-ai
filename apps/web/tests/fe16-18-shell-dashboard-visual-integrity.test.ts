import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-14 casca autenticada e centro de trabalho", () => {
  it("usa uma casca sóbria sem busca pill ou parede de acesso promocional", () => {
    const shell = read("src/components/layout/SidebarLayout.tsx");

    expect(shell).toContain("rounded-md border bg-card p-8 text-center shadow-none");
    expect(shell).toContain("Buscar páginas");
    expect(shell).toContain('type="search"');
    expect(shell).toContain("rounded-md border bg-muted/50");
    expect(shell).not.toContain("w-full pl-10 pr-4 py-2 rounded-full");
  });

  it("editorializa os dashboards legados sem inventar dados", () => {
    const commandCenter = read("src/modules/core/components/SofiaCommandCenter.tsx");
    const bi = read("src/modules/bi/pages/BiDashboardPage.tsx");
    const finance = read("src/modules/finance/pages/FinanceDashboardPage.tsx");
    const manager = read("src/modules/ai/pages/SofiaManagerDashboard.tsx");

    expect(commandCenter).toContain("Visão do piloto");
    expect(commandCenter).toContain("Ver planos e disponibilidade");
    expect(commandCenter).not.toContain("gateway Sofia");
    expect(commandCenter).not.toContain("Uso do Plano Premium");
    expect(bi).toContain("Governança / indicadores");
    expect(bi).toContain("Indicadores do negócio");
    expect(finance).toContain("Administração / financeiro");
    expect(manager).toContain("Sofia / gestão revisável");
    expect(manager).not.toContain("rounded-2xl");
  });
});
