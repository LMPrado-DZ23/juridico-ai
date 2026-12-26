import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const files = [
  "src/routes/portal-cliente/processos.tsx",
  "src/routes/portal-cliente/documentos.tsx",
  "src/routes/portal-cliente/contratos.tsx",
  "src/routes/portal-cliente/financeiro.tsx",
  "src/routes/portal-cliente/notificacoes.tsx",
  "src/routes/portal-cliente/solicitacoes.tsx",
];

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => fs.readFileSync(path.resolve(webRoot, file), "utf8");

describe("FE-20-51 Portal do Cliente: superfícies editoriais", () => {
  it("padroniza títulos e contexto nas seis rotas", () => {
    for (const file of files) {
      const source = read(file);
      expect(source).toContain(
        "text-[11px] font-semibold uppercase tracking-[0.18em] text-primary",
      );
      expect(source).toContain("text-3xl font-semibold tracking-tight");
      expect(source).toContain("PortalRouteGuard");
      expect(source).not.toContain("text-3xl font-bold tracking-tight");
    }
  });

  it("preserva contratos de dados e estados fail-closed do portal", () => {
    const sources = files.map(read).join("\n");

    expect(sources).toContain("PortalContractState");
    expect(sources).toContain("usePortalProcesses");
    expect(sources).toContain("Nenhum processo disponível");
    expect(sources).toContain("Portal do cliente / financeiro");
  });
});
