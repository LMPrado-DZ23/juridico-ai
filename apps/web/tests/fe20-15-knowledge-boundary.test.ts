import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-20-15 fronteira fail-closed da Biblioteca Jurídica", () => {
  it("não carrega documentos nem inicia upload sem contrato autorizado", () => {
    const page = read("src/modules/knowledge-base/pages/KnowledgeBasePage.tsx");
    const route = read("src/routes/biblioteca-juridica/index.tsx");

    expect(page).toContain("Biblioteca indisponível neste ambiente");
    expect(page).toContain("contrato FastAPI tenant-scoped");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("useKnowledgeDocuments");
    expect(page).not.toContain("KnowledgeUploadDialog");
    expect(page).not.toContain("Hoje, 09:42");
    expect(page).not.toContain("Categorias Ativas");
    expect(route).not.toContain("beforeLoad");
  });
});
