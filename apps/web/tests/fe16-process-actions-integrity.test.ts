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
      'disabled\n                title="Gerenciamento de partes indisponível no momento"',
    );
    expect(source).toContain(
      'disabled\n                  title="Criação de prazos indisponível no momento"',
    );
    expect(source).toContain(">\n                Gerenciar Partes\n              </Button>");
    expect(source).toContain(">\n                  Adicionar Prazo\n                </Button>");
    expect(source).toContain('title="Ações das partes indisponíveis no momento"');
    expect(source).toContain('title="Ações de honorários indisponíveis no momento"');
  });

  it("preserva ações já bloqueadas e mensagens honestas das áreas sem contrato", async () => {
    const source = (
      await readFile(
        resolve(root, "src/modules/legal-process/pages/ProcessDetailsPage.tsx"),
        "utf8",
      )
    ).replace(/\r\n/g, "\n");

    expect(source).toContain('title="Ação indisponível no momento"');
    expect(source).toContain("Tarefas indisponíveis no momento. Nenhuma");
    expect(source).toContain("Anotações indisponíveis no momento. Nenhuma");
  });
});
