import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const acceptancePath = resolve(process.cwd(), "../../docs/frontend/ACEITE.csv");
const productAcceptancePath = resolve(process.cwd(), "../../docs/MATRIZ_ACEITE.csv");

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
  it("mantém linhas CSV válidas com portão e nível CI", () => {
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
    ]);
    expect(lines.length).toBeGreaterThan(1);
    const ids = new Set<string>();

    for (const [index, line] of lines.slice(1).entries()) {
      const columns = parseCsvLine(line);
      expect(columns, `linha ${index + 2}`).toHaveLength(10);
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
      expect(
        [
          "G-WEB-1",
          "G-WEB-2",
          "G-WEB-3",
          "G-MOB",
          "G-DESK",
          "PILOTO",
          "FECHAMENTO_PILOTO",
          "POS_PILOTO",
        ],
        `portão na linha ${index + 2}`,
      ).toContain(columns[7]?.trim());
      expect(["branch", "gate"], `nível CI na linha ${index + 2}`).toContain(columns[9]?.trim());
      if (columns[5]?.trim() === "CI_VERIFIED") {
        expect(columns[8], `SHA de CI na linha ${index + 2}`).toMatch(/^[0-9a-f]{40}$/);
        expect(columns[4], `run de CI na linha ${index + 2}`).toMatch(
          /(?:actions\/runs\/|run\s+)\d{11}/i,
        );
      } else {
        expect(columns[8], `SHA sem CI na linha ${index + 2}`).toBe("");
      }
    }
  });

  it("mantém a matriz do produto completa, rastreável e sem aprovações presumidas", () => {
    const lines = readFileSync(productAcceptancePath, "utf8")
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .filter(Boolean);
    const headerLine = lines[0];
    if (!headerLine) throw new Error("Matriz do produto sem cabeçalho");
    const header = parseCsvLine(headerLine);
    expect(header).toEqual([
      "id",
      "requisito",
      "persona",
      "prioridade",
      "criterio_aceite",
      "origem_plano",
      "estado",
      "evidencia",
      "bloqueio",
    ]);
    expect(lines).toHaveLength(63);

    const ids = new Set<string>();
    const counts = { rq: 0, core: 0, area: 0, deliverable: 0, gate: 0 };
    for (const [index, line] of lines.slice(1).entries()) {
      const columns = parseCsvLine(line);
      expect(columns, `linha ${index + 2}`).toHaveLength(9);
      const [id, requirement, persona, priority, criterion, source, status, evidence] = columns;
      expect(id, `id na linha ${index + 2}`).toBeTruthy();
      expect(ids.has(id ?? ""), `id duplicado ${id}`).toBe(false);
      ids.add(id ?? "");
      expect(requirement?.trim()).not.toBe("");
      expect(persona?.trim()).not.toBe("");
      expect(priority?.trim()).not.toBe("");
      expect(criterion?.trim()).not.toBe("");
      expect(source).toContain("Plano Mestre consolidado 2.0");
      expect(status).toBe("PENDENTE");
      expect(evidence).toBe("");

      if (id?.startsWith("RQ-")) counts.rq += 1;
      else if (id?.startsWith("CORE-")) counts.core += 1;
      else if (id?.startsWith("AREA-")) counts.area += 1;
      else if (id?.startsWith("DELIV-")) counts.deliverable += 1;
      else if (id?.startsWith("GATE-")) counts.gate += 1;
      else throw new Error(`Prefixo de ID não reconhecido: ${id}`);
    }

    expect(counts).toEqual({ rq: 26, core: 9, area: 14, deliverable: 12, gate: 1 });
  });
});
