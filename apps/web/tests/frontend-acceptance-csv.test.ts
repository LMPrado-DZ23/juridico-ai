import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const acceptancePath = resolve(process.cwd(), "../../docs/frontend/ACEITE.csv");

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const next = line[index + 1];
    if (character === '"' && quoted && next === '"') {
      field += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      fields.push(field);
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) {
    throw new Error("Campo CSV sem fechamento de aspas");
  }
  fields.push(field);
  return fields;
}

describe("matriz de aceite do frontend", () => {
  it("mantém todas as linhas nas quinze colunas RFC-like", () => {
    const lines = readFileSync(acceptancePath, "utf8").split(/\r?\n/).filter(Boolean);
    const headerLine = lines[0];
    if (!headerLine) throw new Error("CSV de aceite sem cabeçalho");
    const header = parseCsvLine(headerLine);

    expect(header).toEqual([
      "id", "requisito", "motor", "prioridade", "portao", "estado", "nivel_ci",
      "sha", "evidencia", "data", "teste", "persona", "ambiente", "resultado_esperado", "bloqueio",
    ]);
    expect(lines.length).toBeGreaterThan(1);
    const ids = new Set<string>();

    for (const [index, line] of lines.slice(1).entries()) {
      const columns = parseCsvLine(line);
      expect(columns, `linha ${index + 2}`).toHaveLength(15);
      const id = columns[0]?.trim() ?? "";
      expect(id, `id na linha ${index + 2}`).not.toBe("");
      expect(ids.has(id), `id duplicado ${id} na linha ${index + 2}`).toBe(false);
      ids.add(id);
      expect(["MUST", "SHOULD", "COULD"], `prioridade na linha ${index + 2}`).toContain(
        columns[3]?.trim(),
      );
      expect(
        [
          "CI_VERIFIED", "PASS", "LOCAL_VERIFIED", "STATIC_VERIFIED", "PARTIAL",
          "NAO_VERIFICADO", "BLOQUEADO_POR_BACKEND", "BLOQUEADO_POR_DONO",
        ],
        `estado na linha ${index + 2}`,
      ).toContain(columns[5]?.trim());
    }
  });
});
