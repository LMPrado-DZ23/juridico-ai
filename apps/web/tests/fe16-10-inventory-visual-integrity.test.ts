import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/components/InventoryTab.tsx"),
  "utf8",
);

describe("FE-16-10 leitura visual do inventário", () => {
  it("mantém a origem server-side e não fabrica completude", () => {
    expect(source).toContain("/api/v1/casos/${processId}/inventario");
    expect(source).toContain("contabilizado pelo servidor");
    expect(source).toContain("Total não informado pelo servidor");
    expect(source).not.toMatch(/\?\?\s*0/);
    expect(source).not.toContain("Math.random");
  });

  it("expõe proporção somente quando o total é positivo e mantém semântica acessível", () => {
    expect(source).toContain("total > 0");
    expect(source).toContain('role="progressbar"');
    expect(source).toContain("aria-valuetext");
    expect(source).toContain("aria-label={`${arquivo.aceito} aceito`}");
    expect(source).toContain("aria-valuemin={0}");
    expect(source).toContain("aria-valuenow={contabilizados}");
    expect(source).toContain('percentual === null ? "não determinado"');
  });
});
