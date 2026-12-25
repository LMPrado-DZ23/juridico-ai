import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
  "utf8",
);

describe("FE-20-45 ficha do processo: superfícies internas", () => {
  it("mantém cartões e ações alinhados ao sistema institucional", () => {
    expect(source).toContain("Caso / detalhes");
    expect(source).toContain("font-serif text-3xl font-semibold tracking-tight");
    expect(source).not.toContain("text-3xl font-bold tracking-tight");
    expect(source).toContain('className="border border-border shadow-none"');
    expect(source).toContain('className="rounded-md"');
    expect(source).not.toContain('className="border-none shadow-sm"');
  });

  it("preserva estados fail-closed e os módulos da ficha", () => {
    expect(source).toContain("Tarefas indisponíveis até existir contrato FastAPI tenant-scoped");
    expect(source).toContain("Anotações indisponíveis até existir contrato FastAPI tenant-scoped");
    expect(source).toContain("EvidenceMatrixTab");
    expect(source).toContain("DebateRoomTab");
  });
});
