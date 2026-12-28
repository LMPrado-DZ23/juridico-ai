import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-09 painel administrativo e matriz com identidade editorial", () => {
  it("preserva a hierarquia editorial nas configurações", () => {
    const legacy = read("src/components/legacy/LegacySettingsPage.tsx");
    const program = read("src/routes/configuracoes/index.tsx");

    expect(program).toContain("import.meta.env.VITE_PRODUCT_SURFACE");
    expect(program).toMatch(
      /surface === undefined \|\| surface === "" \|\| surface === "web" \? \(\s*<LegacySettingsPage \/>\s*\) : \(\s*<ProgramSettingsPage \/>/,
    );
    expect(program).toContain("Controles / Administração");
    expect(program).toMatch(
      /<h1 className="font-serif text-3xl font-semibold">Administração do escritório<\/h1>/,
    );
    expect(program).toContain("tracking-widest text-primary");
    expect(program).not.toContain("hover:shadow-md");

    expect(legacy).toContain("Controles / Administração");
    expect(legacy).toContain("font-serif text-3xl");
    expect(legacy).toContain("Sem conexão · alterações pausadas");
    expect(legacy).toContain("rounded-none border-b-2");
    expect(legacy).toContain("rounded-md shadow-none");
    expect(legacy).not.toContain("rounded-2xl");
    expect(legacy).not.toContain("hover:shadow-md");
    expect(program).toContain('permission="settings.view"');
    expect(program).toContain("Alterações administrativas estão pausadas.");
  });

  it("mantém a matriz sem consultas ou ações quando offline", () => {
    const page = read("src/modules/legal-process/components/EvidenceMatrixTab.tsx");

    expect(page).toContain("useOnlineStatus");
    expect(page).toContain("enabled: online");
    expect(page).toContain("Matriz indisponível offline");
    expect(page).toContain("if (!online)");
    expect(page).toContain("Nenhum dado é exibido sem retorno do servidor.");
    expect(page.indexOf("if (!online)")).toBeLessThan(page.indexOf("Matriz indisponível offline"));
    expect(page).toContain(
      "disabled={!online || validando || !citacao.fonte.trim() || !citacao.trecho.trim()}",
    );
    expect(page).toContain("disabled={!online || pesquisando");
    expect(page).toContain("rounded-md shadow-none");
    expect(page).not.toContain('className="rounded-full"');
  });

  it("não confunde limites administrativos com completude dos autos", () => {
    const page = read("src/components/legacy/LegacySettingsPage.tsx");

    expect(page).toContain("Completude dos autos não se aplica a este painel");
    expect(page).toContain("não recebe arquivos nem páginas dos autos");
    expect(page).toContain("não declaram os autos completos");
  });
});
