import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-17 integridade das ações documentais", () => {
  it("mantém upload limitado ao contrato multipart disponível", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");

    expect(dialog).toContain("const UPLOAD_CONTRACT_AVAILABLE = true");
    expect(dialog).toContain(
      "O envio multipart será vinculado ao processo selecionado pelo servidor",
    );
    expect(dialog).toContain("não serão gravados");
  });

  it("não apresenta ações mortas da Central Documental como operacionais", () => {
    const page = source("src/modules/documents/pages/DocumentsListPage.tsx");

    expect(page).toContain("Enviar documento");
    expect(page).toContain(
      "<DocumentUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />",
    );
    expect(page).toContain("Filtros avançados ainda não possuem contrato operacional");
    expect(page).toContain("Excluir (indisponível)");
    expect(page).toContain("Área Segura indisponível");
    expect(page).toContain("Ações do Data Room ainda não possuem contrato");
    expect(page).not.toContain('toast.info("Filtros avançados"');
    expect(page).not.toContain('toast.info("Exclusão segura"');
  });
});
