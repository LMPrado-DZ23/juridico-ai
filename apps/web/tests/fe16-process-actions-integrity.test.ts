import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");

describe("FE-16-06 integridade das ações da ficha do caso", () => {
  it("não oferece controles sem handler enquanto os contratos relacionados não existem", async () => {
    const source = (
      await readFile(
        resolve(root, "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
        "utf8",
      )
    ).replace(/\r\n/g, "\n");

    expect(source).toContain(
      'disabled\n                title="Gerenciamento de partes aguarda contrato do backend"',
    );
    expect(source).toContain("<ConfirmedDeadlinesPanel caseId={processId} />");
    expect(source).toContain(">\n                Gerenciar Partes\n              </Button>");
    const deadlines = await readFile(
      resolve(root, "src/modules/legal-process/components/ConfirmedDeadlinesPanel.tsx"),
      "utf8",
    );
    expect(deadlines).toContain("canConfirm &&");
    expect(deadlines).toContain("onSubmit=");
    expect(deadlines).toContain("Confirmar prazo");
    expect(source).toContain('title="Ações das partes aguardam contrato do backend"');
    expect(source).toContain('title="Ações de honorários aguardam contrato do backend"');
  });

  it("preserva ações já bloqueadas e mensagens honestas das áreas sem contrato", async () => {
    const source = (
      await readFile(
        resolve(root, "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
        "utf8",
      )
    ).replace(/\r\n/g, "\n");

    expect(source).toContain('title="Ação aguardando contrato do backend"');
    expect(source).toContain("Tarefas indisponíveis até existir contrato FastAPI tenant-scoped");
    expect(source).toContain("Anotações indisponíveis até existir contrato FastAPI tenant-scoped");
  });
});
