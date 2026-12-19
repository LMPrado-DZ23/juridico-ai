import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-14-22: Workflow e Agenda fail-closed", () => {
  it("protege Workflow sem consultar dados ou oferecer mutações legadas", () => {
    const workflow = read("src/modules/workflow/pages/WorkflowPage.tsx");

    expect(workflow).toContain('permission="workflow.view"');
    expect(workflow).toContain("Workflow indisponível");
    expect(workflow).toContain('role="status"');
    expect(workflow).not.toContain("useWorkflow");
    expect(workflow).not.toContain("useAutomations");
    expect(workflow).not.toContain("useChecklists");
    expect(workflow).not.toContain("supabase");
    expect(workflow).not.toContain("Novo Fluxo");
  });

  it("protege Agenda sem consultar eventos ou oferecer criação legada", () => {
    const agenda = read("src/modules/agenda/pages/AgendaPage.tsx");

    expect(agenda).toContain('permission="agenda.view"');
    expect(agenda).toContain("Agenda indisponível");
    expect(agenda).toContain('role="status"');
    expect(agenda).not.toContain("useAgenda");
    expect(agenda).not.toContain("EventFormDialog");
    expect(agenda).not.toContain("supabase");
    expect(agenda).not.toContain("Novo Agendamento");
  });

  it("não deixa os serviços legados como fonte operacional das páginas", () => {
    const services = [
      "src/modules/workflow/services/workflowService.ts",
      "src/modules/agenda/services/agenda-service.ts",
    ]
      .map(read)
      .join("\n");

    expect(services).toContain("supabase");
    expect(read("src/modules/workflow/pages/WorkflowPage.tsx")).not.toContain("workflowService");
    expect(read("src/modules/agenda/pages/AgendaPage.tsx")).not.toContain("agenda-service");
  });
});
