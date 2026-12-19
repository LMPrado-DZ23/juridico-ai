import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const route = readFileSync(resolve(process.cwd(), "src/routes/e2e/mcp.tsx"), "utf8");

describe("FE-14-31 rota técnica MCP", () => {
  it("permanece fechada sem a flag sintética de E2E", () => {
    expect(route).toContain('import.meta.env.VITE_E2E_AUTHENTICATED !== "1"');
    expect(route).toContain("return null;");
  });

  it("exige a permissão de configurações antes de renderizar a Central", () => {
    expect(route).toContain("PermissionGate");
    expect(route).toContain('permission="settings.view"');
    expect(route).toContain("A rota de teste MCP exige a permissão settings.view.");
    expect(route).not.toMatch(/return <McpCentralPage\s*\/>/);
  });
});
