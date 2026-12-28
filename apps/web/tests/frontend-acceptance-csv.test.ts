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
  it("mantém todas as colunas de rastreabilidade e critérios", () => {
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
      for (const field of columns.slice(10)) expect(field.trim()).not.toBe("");
      expect(
        [
          "G-WEB-1",
          "G-WEB-2",
          "G-WEB-3",
          "G-MOB",
          "G-DESK",
          "PILOTO",
          "FECHAMENTO_PILOTO",
          "G-ESC-1",
          "G-ESC-2",
          "POS_PILOTO",
        ],
        `portão na linha ${index + 2}`,
      ).toContain(columns[7]);
      if (columns[5] === "CI_VERIFIED") {
        expect(columns[8], `SHA na linha ${index + 2}`).toMatch(/^[0-9a-f]{40}$/);
        expect(columns[9], `nível CI na linha ${index + 2}`).toMatch(/^(branch|portao)$/);
        expect(columns[4], `execução CI na linha ${index + 2}`).toMatch(
          new RegExp("actions/runs/[0-9]+"),
        );
      }
      if (columns[5] !== "CI_VERIFIED" && columns[5] !== "PASS") {
        expect(columns[8], `SHA sem verificação na linha ${index + 2}`).toBe("");
        expect(columns[9], `nível CI sem verificação na linha ${index + 2}`).toBe("");
      }
      const id = columns[0]?.trim() ?? "";
      expect(id, `id na linha ${index + 2}`).not.toBe("");
      expect(ids.has(id), `id duplicado ${id} na linha ${index + 2}`).toBe(false);
      ids.add(id);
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
    // Linha de base de 174 requisitos e 30 linhas de rastreabilidade do §30.2.
    expect(ids.size).toBe(204);
    const adv = [
      "01a",
      "01b",
      "01c",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07a",
      "07b",
      "08a",
      "08b",
      "09",
      "10a",
      "10b",
      "10c",
      "11",
      "12",
      "13a",
      "13b",
      "14",
      "15a",
      "15b",
      "16",
      "17",
      "17b",
      "18",
      "19",
      "20",
      "21",
    ];
    for (const id of adv) expect(ids.has(`FE-ADV-${id}`)).toBe(true);
  });
});
