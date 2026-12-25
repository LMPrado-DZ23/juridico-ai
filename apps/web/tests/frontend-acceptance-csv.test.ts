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
  it("mantém todas as linhas nas treze colunas RFC-like", () => {
    const lines = readFileSync(acceptancePath, "utf8").split(/\r?\n/).filter(Boolean);
    const headerLine = lines[0];
    if (!headerLine) throw new Error("CSV de aceite sem cabeçalho");
    const header = parseCsvLine(headerLine);

    expect(header).toEqual([
      "id",
      "prioridade",
      "requisito",
      "teste",
      "evidencia",
      "estado",
      "bloqueio",
      "portao",
      "sha",
      "nivel_ci",
      "persona",
      "ambiente",
      "resultado_esperado",
    ]);
    expect(lines.length).toBeGreaterThan(1);
    const ids = new Set<string>();

    for (const [index, line] of lines.slice(1).entries()) {
      const columns = parseCsvLine(line);
      expect(columns, `linha ${index + 2}`).toHaveLength(13);
      const id = columns[0]?.trim() ?? "";
      expect(id, `id na linha ${index + 2}`).not.toBe("");
      expect(ids.has(id), `id duplicado ${id} na linha ${index + 2}`).toBe(false);
      ids.add(id);
      for (const column of [10, 11, 12]) {
        expect(columns[column]?.trim(), `metadados na linha ${index + 2}`).toBeTruthy();
      }
      expect(["MUST", "SHOULD", "COULD"], `prioridade na linha ${index + 2}`).toContain(
        columns[1]?.trim(),
      );
      expect(
        [
          "PASS",
          "FAIL",
          "PARTIAL",
          "STATIC_VERIFIED",
          "LOCAL_VERIFIED",
          "CI_VERIFIED",
          "NOT_RUN",
          "NOT_VERIFIED",
          "BLOCKED_BY_BACKEND",
        ],
        `estado na linha ${index + 2}`,
      ).toContain(columns[5]?.trim());
    }
  });
});
