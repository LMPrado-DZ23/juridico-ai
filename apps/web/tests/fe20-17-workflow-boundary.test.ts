import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function read(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-20-17 fronteira fail-closed de Workflow", () => {
  it("mantém a rota protegida e remove fluxos legados sem consumidores", () => {
    const page = read("src/modules/workflow/pages/WorkflowPage.tsx");

    expect(page).toContain('permission="workflow.view"');
    expect(page).toContain("Workflow indisponível neste ambiente");
    expect(page).toContain("contrato FastAPI/MCP");
    expect(page).toContain("tenant-scoped");
    expect(page).not.toContain("useWorkflow");
    expect(page).not.toContain("useAutomations");
    expect(page).not.toContain("useChecklists");
    expect(page).not.toContain("supabase");
    expect(
      existsSync(resolve(process.cwd(), "src/modules/workflow/services/workflowService.ts")),
    ).toBe(false);
    expect(existsSync(resolve(process.cwd(), "src/modules/workflow/hooks/useWorkflow.ts"))).toBe(
      false,
    );
  });
});
