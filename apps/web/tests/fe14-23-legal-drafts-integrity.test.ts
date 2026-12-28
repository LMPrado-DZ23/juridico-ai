import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("FE-14-23: Minutas e Aprovações com contrato autorizado", () => {
  const page = read("src/modules/legal-documents/pages/LegalDraftsPage.tsx");

  it("protege a consulta por identidade, empresa e conexão", () => {
    expect(page).toContain('permission="draft.view"');
    expect(page).toContain("requireAuthenticated");
    expect(page).toContain("!!user?.id && !!profile?.company_id");
    expect(page).toContain('["pc16-drafts", user?.id, profile?.company_id]');
    expect(page).toContain("enabled: identity && online");
    expect(page).toContain("Identidade e empresa precisam estar confirmadas.");
    expect(page).not.toContain("supabase");
  });

  it("mantém a rota de aprovação na fila de revisão", () => {
    const route = read("src/routes/aprovacoes.tsx");
    expect(route).toContain('createFileRoute("/aprovacoes")');
    expect(route).toContain("LegalDraftsPage");
    expect(route).toContain('initialTab="fila"');
    expect(page).toContain('initialTab !== "fila" || item.status === "em_revisao"');
    expect(route).not.toContain("supabase");
  });

  it("vincula decisões e exportações à versão e ao hash retornados", () => {
    expect(page).toContain('permissions.includes("draft.approve")');
    expect(page).toContain('permissions.includes("draft.export")');
    expect(page).toContain('"Idempotency-Key": key');
    expect(page).toContain("result.versao_exata !== input.versao_exata");
    expect(page).toContain("result.hash_canonico !== input.hash_canonico");
    expect(page).toContain("result.canonicalTextHash !== input.hash_canonico");
    expect(page).not.toContain("legalDraftService");
  });
});
