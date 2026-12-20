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
    expect(source).toContain("Nenhum saldo, receita, honorário ou inadimplência é inferido como zero");
    expect(source).not.toContain("saldo_atual: 0");
    expect(source).not.toContain("receita_mensal: 0");
    expect(source).not.toContain("const totals = summary ||");
  });

  it("mantém cartões com hierarquia institucional", () => {
    expect(source).toContain("border-border bg-card shadow-none");
    expect(source).not.toContain("border-none shadow-sm bg-card");
  });
});
