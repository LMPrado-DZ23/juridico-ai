import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/pages/ProcessesListPage.tsx"),
  "utf8",
);

describe("FE-20-35 lista de processos responsiva e recuperável", () => {
  it("preserva a largura da tabela e oferece rolagem horizontal acessível", () => {
    expect(source).toContain('className="overflow-x-auto" tabIndex={0}');
    expect(source).toContain('aria-label="Tabela de processos"');
    expect(source).toContain('className="min-w-[760px]"');
  });

  it("diferencia lista vazia de filtro sem resultado e permite limpar", () => {
    expect(source).toContain('"Nenhum processo autorizado foi encontrado."');
    expect(source).toContain('"Nenhum processo corresponde aos filtros selecionados."');
    expect(source).toContain("Limpar filtros");
  });

  it("expõe prioridade no filtro da lista e envia a escolha no contrato da busca", () => {
    expect(source).toContain('aria-label="Filtrar por prioridade"');
    expect(source).toContain('<SelectItem value="urgent">Urgente</SelectItem>');
    expect(source).toContain("priority: filters.priority");
  });
});
