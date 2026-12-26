import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-10 Sofia e Central Documental sem aparência genérica de IA", () => {
  it("apresenta o Command Center como ambiente de trabalho, não como vitrine de IA", () => {
    const page = read("src/modules/core/components/SofiaCommandCenter.tsx");

    expect(page).toContain("Centro de trabalho");
    expect(page).toContain("Visão do piloto");
    expect(page).toContain("rounded-md shadow-none");
    expect(page).toContain("dados exibidos dependem do serviço tenant-scoped");
    expect(page).not.toContain("Bom dia,");
    expect(page).not.toContain("backdrop-blur");
    expect(page).not.toContain("hover:shadow-2xl");
    expect(page).not.toContain("bg-gradient");
  });

  it("mantém a Central Documental honesta e pausada offline", () => {
    const page = read("src/modules/documents/pages/DocumentsListPage.tsx");
    const documentsHook = read("src/modules/documents/hooks/use-documents.ts");
    const dataRoomHook = read("src/modules/documents/hooks/useDataRoom.ts");

    expect(page).toContain("Arquivo / Custódia documental");
    expect(page).toContain("Central Documental pausada offline");
    expect(page).toContain("Nenhuma consulta documental foi iniciada sem conexão");
    expect(page).toContain("rounded-none border-b border-border bg-transparent");
    expect(page).not.toContain('className="pl-10 rounded-full bg-card shadow-sm"');
    expect(documentsHook).toContain("enabled = true");
    expect(dataRoomHook).toContain("enabled = true");
  });
});
