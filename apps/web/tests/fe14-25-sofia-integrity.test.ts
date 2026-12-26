import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-25: Sofia Contratual fail-closed", () => {
  it("bloqueia entrevista e geração de minuta sem Edge Function ou Supabase", () => {
    const page = read("src/modules/ai/agents/contract/components/SofiaInterview.tsx");

    expect(page).toContain('permission="ai.view"');
    expect(page).toContain("Sofia Contratual indisponível");
    expect(page).toContain('role="status"');
    expect(page).not.toContain("useContractInterview");
    expect(page).not.toContain("useGenerateMinuta");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("Gerar Minuta");
  });

  it("bloqueia análise e ações do agente sem dados ou sucesso fictício", () => {
    const tab = read("src/modules/ai/agents/contract/components/ContractAgentTab.tsx");

    expect(tab).toContain("Análise Sofia indisponível");
    expect(tab).toContain('role="status"');
    expect(tab).not.toContain("useContractAnalysis");
    expect(tab).not.toContain("supabase");
    expect(tab).not.toContain("risk_score");
    expect(tab).not.toContain("Ação processada");
  });
});
