import { describe, expect, it, vi } from "vitest";
import {
  createDebateWorkspaceConnection,
  validateDebateStart,
  type DebateStartInput,
  type DebateWorkspaceSnapshot,
} from "@/modules/legal-process/contracts/debate-workspace";

const snapshot: DebateWorkspaceSnapshot = {
  processId: "processo-sintetico",
  revision: "v1",
  acknowledgedOperationKeys: [],
  inventoryComplete: true,
  canStart: true,
  canIntervene: false,
  maxRounds: 3,
  maxTokens: 1000,
  maxCentavos: 2500,
  providers: ["a", "b", "c"].map((id) => ({
    id,
    nome: id,
    oficial: true,
    modelos: [{ id: "modelo", nome: "Modelo", autorizado: true }],
  })),
  session: null,
};
const input: DebateStartInput = {
  selections: {
    defesa: { providerId: "a", modelId: "modelo" },
    critico: { providerId: "b", modelId: "modelo" },
    avaliador: { providerId: "c", modelId: "modelo" },
    auditor: { providerId: "b", modelId: "modelo" },
  },
  rounds: 3,
  maxTokens: 1000,
  maxCentavos: 2500,
};

describe("limites da sala de debate", () => {
  it("encaminha controles e intervenção autorizados com a chave recebida", async () => {
    const transport = vi.fn().mockResolvedValue(undefined);
    const connection = createDebateWorkspaceConnection(
      {
        ...snapshot,
        canIntervene: true,
        session: {
          id: "s1",
          status: "ativo",
          controles: { pausar: true, retomar: true, cancelar: true },
        },
      },
      transport,
    );
    for (const type of ["pause", "resume", "cancel"] as const) {
      await connection.execute({ type, sessionId: "s1" }, `key-${type}`);
      expect(transport).toHaveBeenLastCalledWith({ type, sessionId: "s1" }, `key-${type}`);
    }
    await connection.execute(
      { type: "intervene", sessionId: "s1", instruction: "Revisar" },
      "key-i",
    );
    expect(transport).toHaveBeenLastCalledWith(
      { type: "intervene", sessionId: "s1", instruction: "Revisar" },
      "key-i",
    );
  });

  it("aceita provedores distintos autorizados dentro dos limites", () => {
    expect(validateDebateStart(input, snapshot)).toEqual([]);
  });

  it("bloqueia inventário incompleto, duplicidade, modelo e limites inválidos", () => {
    const invalid: DebateStartInput = {
      ...input,
      selections: { ...input.selections, critico: input.selections.defesa },
      rounds: 4,
      maxTokens: 0,
      maxCentavos: 2501,
    };
    const errors = validateDebateStart(invalid, {
      ...snapshot,
      inventoryComplete: false,
      providers: snapshot.providers.map((provider) => ({ ...provider, oficial: false })),
    });
    expect(errors.length).toBeGreaterThanOrEqual(7);
  });

  it("valida o estado antes de encaminhar comandos ao transporte", async () => {
    const transport = vi.fn().mockResolvedValue(undefined);
    expect(() => createDebateWorkspaceConnection({}, transport)).toThrow();
    const connection = createDebateWorkspaceConnection(
      { ...snapshot, inventoryComplete: false },
      transport,
    );
    await expect(connection.execute({ type: "start", input }, "operation-1")).rejects.toThrow();
    await expect(
      connection.execute({ type: "pause", sessionId: "missing" }, "operation-2"),
    ).rejects.toThrow();
    expect(transport).not.toHaveBeenCalled();
    const allowed = createDebateWorkspaceConnection(snapshot, transport);
    await allowed.execute({ type: "start", input }, "operation-3");
    expect(transport).toHaveBeenCalledWith({ type: "start", input }, "operation-3");
  });

  it("exige sessão e capacidade explícita para controle e intervenção", async () => {
    const transport = vi.fn().mockResolvedValue(undefined);
    const connection = createDebateWorkspaceConnection(
      {
        ...snapshot,
        canIntervene: false,
        session: { id: "s1", status: "ativo", controles: { pausar: true, cancelar: false } },
      },
      transport,
    );
    await connection.execute({ type: "pause", sessionId: "s1" }, "p1");
    await expect(connection.execute({ type: "cancel", sessionId: "s1" }, "c1")).rejects.toThrow();
    await expect(connection.execute({ type: "pause", sessionId: "s2" }, "p2")).rejects.toThrow();
    await expect(
      connection.execute({ type: "intervene", sessionId: "s1", instruction: "Revisar" }, "i1"),
    ).rejects.toThrow();
    expect(transport).toHaveBeenCalledTimes(1);
  });
});
