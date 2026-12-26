import { describe, expect, it } from "vitest";
import {
  DebateSessionSchema,
  ProvidersResponseSchema,
} from "@/modules/legal-process/contracts/debate";

describe("contratos da sala de debate", () => {
  it("aceita provedores oficiais e modelos autorizados", () => {
    const resultado = ProvidersResponseSchema.parse({
      provedores: [
        {
          id: "provider-1",
          nome: "Provedor sintético",
          oficial: true,
          modelos: [{ id: "model-1", nome: "Modelo sintético", autorizado: true }],
        },
      ],
    });

    expect(resultado.provedores[0]?.modelos[0]?.autorizado).toBe(true);
  });

  it("valida sessão, custo, mensagens, controles e intervenção", () => {
    const resultado = DebateSessionSchema.parse({
      id: "debate-1",
      status: "pausado",
      tetoReais: 25,
      custoReais: 3.5,
      tokensConsumidos: 120,
      controles: { pausar: false, retomar: true, cancelar: true },
      mensagens: [
        {
          id: "message-1",
          rodada: 1,
          papel: "critico",
          modeloSolicitado: "model-1",
          modeloRetornado: "model-1",
          tokens: 120,
          custoReais: 3.5,
          referencias: [],
        },
      ],
      intervencoes: [{ id: "intervention-1", instrucao: "Instrução sintética", versao: 1 }],
    });

    expect(resultado.custoReais).toBe(3.5);
    expect(resultado.mensagens?.[0]?.papel).toBe("critico");
    expect(resultado.controles?.retomar).toBe(true);
  });

  it("rejeita papel e custo inválidos", () => {
    const resultado = DebateSessionSchema.safeParse({
      id: "debate-1",
      status: "em_execucao",
      custoReais: -1,
      mensagens: [{ id: "message-1", rodada: 0, papel: "juiz" }],
    });
    expect(resultado.success).toBe(false);
  });
});
