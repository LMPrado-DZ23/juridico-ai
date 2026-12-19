import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-24: Contratos fail-closed", () => {
  it("bloqueia lista, criação e detalhe sem Supabase ou mutações", () => {
    const pages = [
      "src/modules/contracts/pages/ContractsListPage.tsx",
      "src/modules/contracts/pages/ContractEditorPage.tsx",
      "src/modules/contracts/pages/ContractDetailsPage.tsx",
    ].map(read);

    for (const page of pages) {
      expect(page).toContain('role="status"');
      expect(page).not.toContain("supabase");
      expect(page).not.toContain("useContracts");
      expect(page).not.toContain("useCreateContract");
      expect(page).not.toContain("toast.success");
      expect(page).not.toContain("company_id");
      expect(page).not.toContain("getPublicUrl");
    }
  });

  it("mantém as três rotas apontando para páginas protegidas", () => {
    expect(read("src/routes/contratos/index.tsx")).toContain("ContractsListPage");
    expect(read("src/routes/contratos/novo.tsx")).toContain("ContractEditorPage");
    expect(read("src/routes/contratos/$contractId.tsx")).toContain("ContractDetailsPage");
  });
});
