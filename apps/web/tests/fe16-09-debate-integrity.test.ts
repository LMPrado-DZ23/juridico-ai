import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/modules/legal-process/components/DebateRoomTab.tsx"),
  "utf8",
);

describe("FE-16-09 integridade da sala de debate", () => {
  it("não apresenta o motor de debate como operacional sem contrato homologado", () => {
    expect(source).toContain("Debate planejado, ainda não homologado");
    expect(source).toContain("Nenhuma rodada foi executada");
    expect(source).toContain(
      "Acesso autorizado por escritório para criar, consultar e controlar sessões.",
    );
    expect(source).not.toContain("api/v1/debates");
    expect(source).not.toContain("useMutation");
    expect(source).not.toContain("provedoresQuery");
  });

  it("mantém os quatro papéis como informação de produto, sem controles fictícios", () => {
    expect(source).toContain('name: "Defesa"');
    expect(source).toContain('name: "Crítico"');
    expect(source).toContain('name: "Avaliador"');
    expect(source).toContain('name: "Auditor"');
    expect(source).toContain("Papéis planejados do debate");
    expect(source).toContain("Fontes versionadas");
  });

  it("explicita o bloqueio offline sem iniciar sessão ou custo", () => {
    expect(source).toContain("useOnlineStatus");
    expect(source).toContain("Debate indisponível sem conexão");
    expect(source).toContain("Nenhuma sessão, rodada ou custo");
    expect(source).toContain('role="status"');
  });

  it("expõe os estados bloqueados sem transformar ausência de contrato em execução", () => {
    expect(source).toContain("Estado da sala");
    expect(source).toContain("Indisponível — contrato do motor não homologado");
    expect(source).toContain("Não verificada — decisão exclusiva do servidor");
    expect(source).toContain("Não verificada — abertura da sala permanece bloqueada");
    expect(source).toContain("Não iniciada — nenhuma rodada ou custo foi criado");
  });
});
