import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceRoot = resolve(process.cwd(), "src");
const read = (relativePath: string) => readFileSync(resolve(sourceRoot, relativePath), "utf8");

describe("FE-20-20: fronteira de contratos sem serviço legado", () => {
  it("mantém as três entradas protegidas e sem chamadas de dados no navegador", () => {
    const pages = [
      "modules/contracts/pages/ContractsListPage.tsx",
      "modules/contracts/pages/ContractEditorPage.tsx",
      "modules/contracts/pages/ContractDetailsPage.tsx",
    ].map(read);

    for (const page of pages) {
      expect(page).toContain("PermissionGate");
      expect(page).toContain('role="status"');
      expect(page).not.toMatch(/supabase|useContracts|contractService|toast\.(success|error)/);
    }
  });

  it("não mantém hook, serviço ou tipos órfãos com acesso ao contrato legado", () => {
    expect(existsSync(resolve(sourceRoot, "modules/contracts/hooks/use-contracts.ts"))).toBe(false);
    expect(existsSync(resolve(sourceRoot, "modules/contracts/services/contract-service.ts"))).toBe(
      false,
    );
    expect(existsSync(resolve(sourceRoot, "modules/contracts/types/index.ts"))).toBe(false);
  });
});
