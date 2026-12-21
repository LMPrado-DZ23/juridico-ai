import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/finance/components/FinancialSummaryCards.tsx"),
  "utf8",
);

describe("FE-20-46 resumo financeiro: ausência de dados honesta", () => {
  it("não converte ausência de resposta em valores financeiros zerados", () => {
    expect(source).toContain("IntegrationUnavailableNotice");
    expect(source).toMatch(
      /Nenhum saldo,\s*receita,\s*honorário ou inadimplência é inferido como zero/,
    );
    expect(source).not.toContain("saldo_atual: 0");
    expect(source).not.toContain("receita_mensal: 0");
    expect(source).not.toContain("const totals = summary ||");
  });

  it("não expõe indicadores até existir um contrato financeiro disponível", () => {
    expect(source).not.toContain("useFinancialSummary");
    expect(source).not.toContain("formatBRL");
    expect(source).not.toContain("saldo_atual");
    expect(source).not.toContain("receita_mensal");
    expect(source).not.toContain("honorarios_pendentes");
    expect(source).not.toContain("<Card");
  });
});
