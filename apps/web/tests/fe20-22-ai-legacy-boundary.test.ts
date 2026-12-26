import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceRoot = resolve(process.cwd(), "src");

describe("FE-20-22: agentes de IA legados sem consumidores", () => {
  it("não mantém serviços ou hooks que chamam Supabase diretamente", () => {
    const legacyFiles = [
      "modules/ai/agents/process/services/processAgentService.ts",
      "modules/ai/agents/process/hooks/useProcessAgent.ts",
      "modules/ai/agents/contract/services/contractIAService.ts",
      "modules/ai/agents/contract/services/contractAgentService.ts",
      "modules/ai/agents/contract/hooks/useContractIA.ts",
      "modules/ai/agents/contract/hooks/useContractAgent.ts",
      "modules/ai/agents/contract/hooks/useContractInterview.ts",
    ];

    for (const file of legacyFiles) {
      expect(existsSync(resolve(sourceRoot, file))).toBe(false);
    }
  });

  it("preserva as superfícies editoriais fail-closed da Sofia e do agente processual", () => {
    const processWidget = readFileSync(
      resolve(sourceRoot, "modules/ai/agents/process/components/ProcessAgentWidget.tsx"),
      "utf8",
    );
    const contractTab = readFileSync(
      resolve(sourceRoot, "modules/ai/agents/contract/components/ContractAgentTab.tsx"),
      "utf8",
    );

    expect(processWidget).toContain("Nenhuma análise foi executada neste ambiente");
    expect(contractTab).toContain("Análise Sofia indisponível");
    expect(processWidget).not.toMatch(/supabase|toast\.success|confidence|risk_score/);
    expect(contractTab).not.toMatch(/supabase|toast\.success|risk_score/);
  });
});
