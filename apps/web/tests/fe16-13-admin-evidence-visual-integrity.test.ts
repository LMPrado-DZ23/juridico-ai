import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-04-09 painel administrativo e matriz com identidade editorial", () => {
  it("retira a linguagem de dashboard genérico das configurações", () => {
    const page = read("src/modules/settings/pages/SettingsPage.tsx");

    expect(page).toContain("Controles / Administração");
    expect(page).toContain("font-serif text-3xl");
    expect(page).toContain("Sem conexão · alterações pausadas");
    expect(page).toContain("rounded-none border-b-2");
    expect(page).toContain("rounded-md shadow-none");
    expect(page).not.toContain("rounded-2xl");
    expect(page).not.toContain("hover:shadow-md");
  });

  it("mantém a matriz sem consultas ou ações quando offline", () => {
    const page = read("src/modules/legal-process/components/EvidenceMatrixTab.tsx");

    expect(page).toContain("useOnlineStatus");
    expect(page).toContain("enabled: podeTentarConsulta");
    expect(page).toContain('redeOnline || origem === "loopback"');
    expect(page).toContain("Matriz indisponível sem conexão");
    expect(page).toContain("Nenhuma consulta foi iniciada");
    expect(page).toContain("!podeTentarConsulta || validando");
    expect(page).toContain("disabled={!podeTentarConsulta || pesquisando}");
    expect(page).toContain("rounded-md shadow-none");
    expect(page).not.toContain('className="rounded-full"');
  });

  it("não confunde limites administrativos com completude dos autos", () => {
    const page = read("src/modules/settings/pages/SettingsPage.tsx");

    expect(page).toContain("Completude dos autos não se aplica a este painel");
    expect(page).toContain("não recebe arquivos nem páginas dos autos");
    expect(page).toContain("não declaram os autos completos");
  });
});
