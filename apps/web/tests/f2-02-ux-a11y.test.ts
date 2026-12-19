import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function source(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("F2-02 UX e acessibilidade fail-closed", () => {
  it("torna a seleção de arquivo operável por teclado e coerente com a allowlist", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");

    expect(dialog).toContain('id="document-file"');
    expect(dialog).toContain('role="button"');
    expect(dialog).toContain('event.key === "Enter"');
    expect(dialog).toContain('event.key === " "');
    expect(dialog).toContain('accept=".pdf,.pdfa,.tif,.tiff,.jpg,.jpeg,.png,.zip"');
    expect(dialog).toContain('aria-label="Remover arquivo selecionado"');
    expect(dialog).toContain('id="document-file-help"');
  });

  it("associa rótulos aos selects e não afirma criptografia sem contrato", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");
    const page = source("src/modules/documents/pages/DocumentsListPage.tsx");

    expect(dialog).toContain('<Label htmlFor="document-category">');
    expect(dialog).toContain('<SelectTrigger id="document-category">');
    expect(dialog).toContain('<Label htmlFor="document-client">');
    expect(dialog).toContain('<SelectTrigger id="document-client">');
    expect(dialog).toContain('<Label htmlFor="document-process">');
    expect(dialog).toContain('<SelectTrigger id="document-process">');
    expect(page).not.toContain("Criptografado");
    expect(page).toContain("Proteção conforme contrato do servidor");
  });

  it("mantém upload bloqueado enquanto o contrato operacional não está provado", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");

    expect(dialog).toMatch(/disabled[\s\S]*title="API de ingestão multipart ainda não disponível"/);
    expect(dialog).toContain("Upload indisponível");
  });
});
