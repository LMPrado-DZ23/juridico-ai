import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = resolve(process.cwd(), "src/modules/ai/pages/SofiaManagerDashboard.tsx");
const hook = resolve(process.cwd(), "src/modules/ai/hooks/useSofiaManager.ts");
const components = resolve(process.cwd(), "src/modules/ai/components/SofiaManagerComponents.tsx");

describe("FE-14 Sofia Gestora", () => {
  it("mantém somente a superfície indisponível até existir contrato autorizado", () => {
    const source = readFileSync(page, "utf8");

    expect(source).toContain("Sofia Gestora indisponível neste ambiente");
    expect(source).not.toContain("SofiaManagerLiveDashboard");
    expect(source).not.toContain("8.4");
    expect(source).not.toContain("R$ 42.000");
    expect(source).not.toContain("18% no Cliente Top 1");
  });

  it("não deixa hooks ou componentes Supabase órfãos da superfície removida", () => {
    expect(() => readFileSync(hook, "utf8")).toThrow();
    expect(() => readFileSync(components, "utf8")).toThrow();
  });
});
