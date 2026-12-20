import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-20-16 fronteira fail-closed da Agenda", () => {
  it("mantém a rota protegida e remove o fluxo legado sem consumidores", () => {
    const page = read("src/modules/agenda/pages/AgendaPage.tsx");

    expect(page).toContain('permission="agenda.view"');
    expect(page).toContain("Agenda indisponível neste ambiente");
    expect(page).toContain("contrato FastAPI/MCP tenant-scoped");
    expect(page).not.toContain("useAgenda");
    expect(page).not.toContain("EventFormDialog");
    expect(page).not.toContain("supabase");
    expect(
      existsSync(resolve(process.cwd(), "src/modules/agenda/services/agenda-service.ts")),
    ).toBe(false);
    expect(existsSync(resolve(process.cwd(), "src/modules/agenda/hooks/use-agenda.ts"))).toBe(
      false,
    );
  });
});
