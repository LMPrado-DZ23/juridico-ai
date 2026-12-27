import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PILOT_EXTENSIONS } from "@/modules/documents/services/multipart-upload";

function source(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("F2-02 UX e acessibilidade fail-closed", () => {
  it("torna a seleção de arquivo operável por teclado e coerente com a allowlist", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");

    expect(dialog).toContain('id="document-file"');
    const input = dialog.match(/<input\s+id="document-file"[\s\S]*?\/>/)?.[0];
    expect(input).toBeDefined();
    expect(input).toContain('type="file"');
    const accept = input?.match(/accept="([^"]+)"/)?.[1]?.split(",");
    expect(accept).toEqual(PILOT_EXTENSIONS.map((extension) => `.${extension}`));

    const picker = dialog.match(/<button\s+ref=\{filePickerRef\}[\s\S]*?<\/button>/)?.[0];
    expect(picker).toBeDefined();
    expect(picker).toContain('type="button"');
    expect(picker).toContain(
      'aria-label={selectedFile ? "Alterar arquivo selecionado" : "Selecionar arquivo"}',
    );
    expect(picker).toContain('aria-describedby="document-file-help"');
    expect(picker).toContain("onClick={() => fileInputRef.current?.click()}");
    expect(picker?.split(">")[0]).not.toContain('role="button"');
    expect(picker?.slice((picker?.indexOf(">") ?? -1) + 1)).not.toMatch(/<(?:button|Button)\b/);
    const remove = dialog.match(
      /<Button\s+type="button"[^>]*aria-label="Remover arquivo selecionado"[^>]*>[\s\S]*?<\/Button>/,
    )?.[0];
    expect(remove).toBeDefined();
    expect(remove).toContain("filePickerRef.current?.focus()");
    expect(dialog).toContain('id="document-file-help"');
  });

  it("associa o processo ao select e não afirma criptografia sem contrato", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");
    const page = source("src/modules/documents/pages/DocumentsListPage.tsx");

    expect(dialog).toContain('<Label htmlFor="document-process">');
    expect(dialog).toContain('<SelectTrigger id="document-process">');
    expect(page).not.toContain("Criptografado");
    expect(page).toContain("Proteção conforme contrato do servidor");
  });

  it("mantém o envio acionável somente online e preserva o contrato de processo", () => {
    const dialog = source("src/modules/documents/components/DocumentUploadDialog.tsx");
    const page = source("src/modules/documents/pages/DocumentsListPage.tsx");

    expect(page).toContain("disabled={!online}");
    expect(dialog).toContain("Selecione um processo autorizado antes de enviar");
    expect(dialog).toContain('placeholder="Selecione um processo autorizado"');
  });
});
