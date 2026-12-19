import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");

describe("FE-16-07 integridade dos dados exibidos na ficha", () => {
  it("não apresenta valor zero quando o backend não informou o valor da causa", async () => {
    const source = await readFile(
      resolve(root, "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
      "utf8",
    );

    expect(source).toContain("process.value !== null && process.value !== undefined");
    expect(source.match(/Não informado/g)?.length).toBeGreaterThanOrEqual(2);
    expect(source).not.toContain('"R$ 0,00"');
  });

  it("só cria o link do cliente quando há identificador e nome verificáveis", async () => {
    const source = await readFile(
      resolve(root, "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
      "utf8",
    );

    expect(source).toContain("process.client_id && process.client?.name");
    expect(source).toContain("params={{ clientId: process.client_id }}");
    expect(source).toContain("Não vinculado");
    expect(source).not.toContain('params={{ clientId: process.client_id ?? "" }}');
  });
});
