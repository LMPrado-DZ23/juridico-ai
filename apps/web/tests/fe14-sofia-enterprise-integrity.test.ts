import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceFile = resolve(process.cwd(), "src/modules/ai/components/SofiaEnterpriseCentral.tsx");

describe("FE-14 central Sofia Enterprise", () => {
  it("não apresenta contexto ou ações legadas sem contrato tenant-scoped", () => {
    const source = readFileSync(sourceFile, "utf8");

    expect(source).toContain("Sofia Enterprise indisponível neste ambiente");
    expect(source).toContain("contrato FastAPI");
    expect(source).not.toContain("TJRJ, STJ, STF");
    expect(source).not.toContain("245 mapeados");
    expect(source).not.toContain("Progress");
    expect(source).not.toContain("useSofia");
    expect(source).not.toContain("onClick");
  });
});
