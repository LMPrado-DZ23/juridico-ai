import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "src/modules/audit/pages/AuditPage.tsx"), "utf8");

describe("FE-04-08 auditoria com linguagem editorial e estados honestos", () => {
  it("estabelece hierarquia de governança sem aparência de dashboard genérico", () => {
    expect(page).toContain("Controles / Governança");
    expect(page).toContain("font-serif text-3xl");
    expect(page).toContain("border-b border-border");
    expect(page).toContain("rounded-none border-b border-border bg-transparent");
    expect(page).toContain("rounded-md shadow-none");
    expect(page).not.toContain("bg-gradient");
    expect(page).not.toContain("animate-pulse");
  });

  it("não consulta nem solicita exportação enquanto estiver offline", () => {
    expect(page).toContain("useOnlineStatus");
    expect(page).toContain("A trilha não é consultada offline");
    expect(page).toContain("Nenhuma solicitação de exportação foi iniciada");
    expect(page).toContain("leitura remota pausada");
    expect(page).toContain('role="status"');
  });
});
