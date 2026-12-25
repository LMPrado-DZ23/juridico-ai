import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/hooks/use-process.ts"),
  "utf8",
);

describe("FE-16 integridade dos lookups de processo", () => {
  it("não consulta classes ou assuntos por Supabase legado", () => {
    expect(source).not.toContain('from "@/integrations/supabase/client"');
    expect(source).not.toContain('.from("process_classes")');
    expect(source).not.toContain('.from("process_subjects")');
  });

  it("falha fechado enquanto não houver contrato tenant-scoped", () => {
    expect(source).toContain("Nenhuma consulta legada foi executada");
    expect(source).toContain('"classes processuais"');
    expect(source).toContain('"assuntos processuais"');
  });
});
