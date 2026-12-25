import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");

describe("FE-16-08 integridade da Sofia na ficha do caso", () => {
  it("mantém a Sofia em estado honesto até existir contrato FastAPI", async () => {
    const source = await readFile(
      resolve(root, "src/modules/ai/agents/process/components/ProcessAgentWidget.tsx"),
      "utf8",
    );

    expect(source).toContain("Nenhuma análise foi executada neste ambiente");
    expect(source).toContain("contrato FastAPI");
    expect(source).not.toContain('from "@/integrations/supabase/client"');
    expect(source).not.toContain("98.5%");
    expect(source).not.toContain("14 movimentações");
    expect(source).not.toContain("Parecer Processual.pdf");
  });
});
