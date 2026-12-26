import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-14-15 — Financeiro fail-closed sem contrato operacional", () => {
  it("não acessa Supabase nem deriva tenant no serviço financeiro", () => {
    const service = source("src/modules/finance/services/finance-service.ts");
    expect(service).not.toMatch(/@\/integrations\/supabase\/client/);
    expect(service).not.toMatch(/\bsupabase\s*\./);
    expect(service).not.toMatch(/\bcompany_id\b/);
    expect(service).toContain("FinanceUnavailableError");
  });

  it("desabilita consultas automáticas e não confirma mutações", () => {
    const hook = source("src/modules/finance/hooks/use-finance.ts");
    expect(hook).toContain("enabled: false");
    expect(hook).toContain("retry: false");
    expect(hook).not.toMatch(/toast\.(success|info)\s*\(/);
  });

  it("não apresenta saldos, transações, exportação ou pagamento como funcionais", () => {
    const page = source("src/modules/finance/pages/FinanceDashboardPage.tsx");
    expect(page).toContain("Financeiro indisponível");
    expect(page).toContain("Nenhum saldo, transação, exportação, lançamento, edição, exclusão");
    expect(page).not.toMatch(/Download|Lançar Transação|Marcar como Pago|toast\.(success|info)/);
  });
});
