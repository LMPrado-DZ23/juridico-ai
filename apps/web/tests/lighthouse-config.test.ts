import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pages = require("../ssg-pages.json") as string[];
const config = require("../lighthouserc.cjs") as {
  ci: {
    collect: { url: string[]; numberOfRuns: number };
    assert: { assertions: Record<string, [string, Record<string, unknown>]> };
  };
};

describe("configuração de homologação Lighthouse", () => {
  it("inclui todas as páginas públicas estáticas em três execuções", () => {
    expect(pages.length).toBeGreaterThan(0);
    expect(config.ci.collect.url.map((url) => new URL(url).pathname)).toEqual(pages);
    expect(config.ci.collect.numberOfRuns).toBe(3);
  });

  it("exige os limites de desempenho e qualidade na mediana", () => {
    const assertions = config.ci.assert.assertions;
    expect(assertions["largest-contentful-paint"]).toEqual([
      "error",
      { maxNumericValue: 2500, aggregationMethod: "median" },
    ]);
    expect(assertions["cumulative-layout-shift"]).toEqual([
      "error",
      { maxNumericValue: 0.1, aggregationMethod: "median" },
    ]);
    expect(assertions["total-blocking-time"]).toEqual([
      "error",
      { maxNumericValue: 200, aggregationMethod: "median" },
    ]);
    for (const category of ["performance", "accessibility", "best-practices", "seo"]) {
      expect(assertions[`categories:${category}`]?.[0]).toBe("error");
    }
  });
});
