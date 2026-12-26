import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-23: Minutas e Aprovações fail-closed", () => {
  it("protege a página sem consultar minutas, fila ou ações legadas", () => {
    const page = read("src/modules/legal-documents/pages/LegalDraftsPage.tsx");

    expect(page).toContain('permission="draft.view"');
    expect(page).toContain("Minutas e Aprovações indisponíveis");
    expect(page).toContain('role="status"');
    expect(page).not.toContain("useLegalDrafts");
    expect(page).not.toContain("useLegalTemplates");
    expect(page).not.toContain("apiRequest");
    expect(page).not.toContain("legalDraftService");
    expect(page).not.toContain("supabase");
    expect(page).not.toContain("Aprovar");
    expect(page).not.toContain("Nova Minuta");
  });

  it("mantém a rota de aprovação sem contrato inventado", () => {
    const route = read("src/routes/aprovacoes.tsx");

    expect(route).toContain('createFileRoute("/aprovacoes")');
    expect(route).toContain("LegalDraftsPage");
    expect(route).toContain('initialTab="fila"');
    expect(route).not.toContain("/api/v1/aprovacoes");
    expect(route).not.toContain("supabase");
  });

  it("não usa serviços legados como fonte operacional da página", () => {
    const page = read("src/modules/legal-documents/pages/LegalDraftsPage.tsx");
    const legacy = [
      "src/modules/legal-documents/services/legalDraftService.ts",
      "src/modules/legal-documents/hooks/useLegalDrafts.ts",
    ]
      .map(read)
      .join("\n");

    expect(legacy).toContain("apiRequest");
    expect(page).not.toContain("legalDraftService");
    expect(page).not.toContain("useLegalDrafts");
  });
});
