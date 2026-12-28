import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-documents/pages/LegalDraftsPage.tsx"),
  "utf8",
);

describe("FE-16-11 editor e fila de aprovação", () => {
  it("diferencia as superfícies sem inventar operações", () => {
    expect(source).toContain('initialTab = "pecas"');
    expect(source).toContain('initialTab === "fila"');
    expect(source).toContain("Fila de aprovação");
    expect(source).toContain("Minutas jurídicas");
    expect(source).not.toContain("useLegalDrafts");
    expect(source).not.toContain("apiRequest");
    expect(source).not.toContain("Aprovar");
  });

  it("explicita indisponibilidade online/offline e a fronteira humana", () => {
    expect(source).toContain("useOnlineStatus");
    expect(source).toContain("indisponíveis sem conexão");
    expect(source).toContain("Nenhuma consulta ou ação de aprovação será iniciada.");
    expect(source).toContain("Aprovação humana separada da geração assistida.");
    expect(source).toContain("segundo fator e permissão para decidir");
    expect(source).toContain('role="status"');
  });

  it("explicita o portão de completude sem inventar contadores ou liberar ações", () => {
    expect(source).toContain("Portão de completude dos autos");
    expect(source).toContain("A completude ainda não foi verificada pelo servidor");
    expect(source).toContain("contadores separados de arquivos e páginas");
    expect(source).toContain("Nenhuma minuta final, aprovação ou exportação pode ser liberada");
  });
});
