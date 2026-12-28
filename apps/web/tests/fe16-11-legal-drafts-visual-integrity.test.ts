import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const page = read("src/modules/legal-documents/pages/LegalDraftsPage.tsx");
const actions = read("src/modules/legal-documents/components/Pc16Actions.tsx");

describe("FE-16-11 editor e fila de aprovação", () => {
  it("diferencia as superfícies e filtra a fila de revisão", () => {
    expect(page).toContain('initialTab = "pecas"');
    expect(page).toContain('initialTab === "fila"');
    expect(page).toContain("Fila de aprovação");
    expect(page).toContain("Minutas jurídicas");
    expect(page).toContain('item.status === "em_revisao"');
  });

  it("suspende ações offline e exige confirmação humana", () => {
    expect(page).toContain("useOnlineStatus");
    expect(page).toContain("Consulta indisponível offline.");
    expect(page).toContain("enabled: identity && online");
    expect(actions).toMatch(
      /online\s*&&\s*inventoryComplete\s*&&\s*canApprove\s*&&\s*bound\s*&&\s*citationsValid/,
    );
    expect(actions).toContain("confirmedBinding !== binding");
    expect(actions).toContain("!approveAllowed || !instruction.trim()");
    expect(actions).toContain("Revisei a versão e suas fontes e confirmo esta operação.");
  });

  it("bloqueia decisões sem completude, versão, hash ou fontes", () => {
    expect(actions).toContain(
      "Completude dos autos não verificada. Aprovação e exportação bloqueadas.",
    );
    expect(actions).toMatch(/online\s*&&\s*inventoryComplete\s*&&\s*canApprove/);
    expect(actions).toMatch(/exportAllowed\s*=\s*online\s*&&\s*inventoryComplete/);
    expect(actions).toContain(
      "version !== undefined && !!hash && !!draft.citation_references?.length",
    );
    expect(actions).toContain(
      "Nenhuma fonte vinculada foi informada. Aprovação e exportação bloqueadas.",
    );
    expect(actions).toContain("Citações bloqueiam aprovação e exportação.");
    expect(actions).toContain("canExportDraft");
    expect(page).toContain("O manifesto não corresponde à versão solicitada.");
  });
});
