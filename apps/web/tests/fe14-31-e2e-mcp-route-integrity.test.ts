import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const route = readFileSync(resolve(process.cwd(), "src/routes/e2e/mcp.tsx"), "utf8");

describe("FE-14-31 rota técnica MCP", () => {
  it("permanece fechada sem a flag sintética de E2E", () => {
    expect(route).toContain('import.meta.env.VITE_E2E_AUTHENTICATED !== "1"');
    expect(route).toContain("return null;");
  });

  it("só renderiza o harness depois da flag sintética", () => {
    const guardIndex = route.indexOf('import.meta.env.VITE_E2E_AUTHENTICATED !== "1"');
    const renderIndex = route.indexOf("return <McpCentralPage />");

    expect(guardIndex).toBeGreaterThanOrEqual(0);
    expect(renderIndex).toBeGreaterThan(guardIndex);
  });
});
