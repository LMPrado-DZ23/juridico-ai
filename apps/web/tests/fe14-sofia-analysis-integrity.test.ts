import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const centralFile = resolve(process.cwd(), "src/modules/ai/components/SofiaEnterpriseCentral.tsx");

describe("FE-14 integridade da análise Sofia", () => {
  it("não mantém hook Sofia legado sem consumidor", () => {
    expect(existsSync(resolve(process.cwd(), "src/hooks/use-sofia.ts"))).toBe(false);
  });

  it("não apresenta confiança nula como percentual real", () => {
    const central = readFileSync(centralFile, "utf8");

    expect(central).toContain("Sofia Enterprise indisponível neste ambiente");
    expect(central).not.toContain("trust_score");
  });
});
