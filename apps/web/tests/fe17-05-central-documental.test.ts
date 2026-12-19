import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function source(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

const page = () => source("src/modules/documents/pages/DocumentsListPage.tsx");
const uploadDialog = () => source("src/modules/documents/components/DocumentUploadDialog.tsx");
const dataRoomBrowser = () => source("src/modules/documents/components/DataRoomBrowser.tsx");
const dataRoomHook = () => source("src/modules/documents/hooks/useDataRoom.ts");
const documentService = () => source("src/modules/documents/services/document-service.ts");

describe("FE-17-05 — boundary fail-closed da Central Documental", () => {
  it("mantém indisponíveis as capacidades sem contrato operacional verificado", () => {
    const pageSource = page();
    const uploadSource = uploadDialog();

    expect(pageSource).toMatch(/disabled[\s\S]*?Upload indisponível/);
    expect(pageSource).toContain("Filtros avançados ainda não possuem contrato operacional");
    expect(pageSource).toContain("Área Segura indisponível");
    expect(pageSource).toContain("Ações do Data Room ainda não possuem contrato");
    expect(uploadSource).toContain("const UPLOAD_CONTRACT_AVAILABLE = false");
    expect(uploadSource).toContain("Nenhum arquivo foi enviado");
    expect(uploadSource).toMatch(
      /nenhum envio, progresso, pausa, retomada ou conclusão será\s+simulado/,
    );
  });

  it("não promete completude, estimativa ou sucesso quando o servidor não fornece esses estados", () => {
    const uploadSource = uploadDialog();

    expect(uploadSource).toContain("Estimativa indisponível");
    expect(uploadSource).toContain("Nenhum valor é exibido aqui");
    expect(uploadSource).toMatch(/Não é possível afirmar que os\s+autos estão completos/);
    expect(uploadSource).toContain("O inventário por página ainda não é informado pelo servidor.");
  });

  it("fecha a fronteira do Data Room sem consulta legada direta ao Supabase", () => {
    const hookSource = dataRoomHook();
    const browserSource = dataRoomBrowser();
    const serviceSource = documentService();

    expect(hookSource).not.toMatch(/from\s+["']@\/integrations\/supabase\/client["']/);
    expect(browserSource).not.toMatch(/from\s+["']@\/integrations\/supabase\/client["']/);
    expect(hookSource).not.toMatch(/supabase\s*\.from\s*\(/);
    expect(browserSource).not.toMatch(/supabase\.storage\.from\s*\(/);
    expect(serviceSource).not.toContain("@/integrations/supabase/client");
    expect(serviceSource).not.toMatch(/\bcompany_id\b/);
    expect(serviceSource).not.toMatch(/getDownloadUrl|createSignedUrl|getPublicUrl/);
  });

  it("não deixa visualizar, baixar, compartilhar ou revogar antes de contrato autorizado", () => {
    const browserSource = dataRoomBrowser();

    expect(browserSource).not.toMatch(/onClick=\{\(\) => handleView\(file\)\}/);
    expect(browserSource).not.toMatch(/onClick=\{\(\) => handleDownload\(file\)\}/);
    expect(browserSource).not.toContain("Compartilhar Link");
    expect(browserSource).not.toContain("Ver Histórico");
    expect(browserSource).not.toContain("Revogar Acesso");
    expect(browserSource).not.toContain("> Seguro<");
  });

  it("não expõe download, OCR ou versões como ações operacionais não verificadas", () => {
    const pageSource = page();

    expect(pageSource).not.toContain("useDownloadDocument");
    expect(pageSource).not.toContain("downloadDocument.mutate");
    expect(pageSource).not.toContain("Análise OCR");
    expect(pageSource).not.toContain("Versões");
  });
});
