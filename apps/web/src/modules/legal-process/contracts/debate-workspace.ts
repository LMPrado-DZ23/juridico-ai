import { z } from "zod";
import { DebateSessionSchema, ProvidersResponseSchema } from "./debate";

export const debateRoles = ["defesa", "critico", "avaliador", "auditor"] as const;
export type DebateRole = (typeof debateRoles)[number];
export type DebateSelection = Record<DebateRole, { providerId: string; modelId: string }>;

// A server adapter must validate this snapshot before exposing the workspace.
export const DebateWorkspaceSnapshotSchema = z.object({
  processId: z.string().min(1),
  revision: z.string().min(1),
  acknowledgedOperationKeys: z.array(z.string().min(1).max(128)),
  inventoryComplete: z.boolean(),
  canStart: z.boolean(),
  canIntervene: z.boolean(),
  maxRounds: z.number().int().min(1).max(3),
  maxTokens: z.number().int().positive(),
  maxCentavos: z.number().int().positive(),
  providers: ProvidersResponseSchema.shape.provedores,
  session: DebateSessionSchema.nullable(),
});
export type DebateWorkspaceSnapshot = z.infer<typeof DebateWorkspaceSnapshotSchema>;
export type DebateStartInput = {
  selections: DebateSelection;
  rounds: number;
  maxTokens: number;
  maxCentavos: number;
};
export type DebateCommand =
  | { type: "start"; input: DebateStartInput }
  | { type: "pause" | "resume" | "cancel"; sessionId: string }
  | { type: "intervene"; sessionId: string; instruction: string };

export type DebateWorkspaceConnection = {
  snapshot: DebateWorkspaceSnapshot;
  execute: (command: DebateCommand, idempotencyKey: string) => Promise<void>;
};

// Keep authorization and session state from the validated server snapshot at the UI boundary.
// The transport must independently authorize and deduplicate every command on the server.
export function createDebateWorkspaceConnection(
  rawSnapshot: unknown,
  transport: DebateWorkspaceConnection["execute"],
): DebateWorkspaceConnection {
  const snapshot = DebateWorkspaceSnapshotSchema.parse(rawSnapshot);
  return {
    snapshot,
    async execute(command, key) {
      if (!key || key.length > 128) throw new Error("Chave de operação inválida.");
      if (command.type === "start") {
        const errors = validateDebateStart(command.input, snapshot);
        if (errors.length) throw new Error(errors.join(" "));
      } else {
        const session = snapshot.session;
        if (!session || session.id !== command.sessionId) throw new Error("Sessão indisponível.");
        if (command.type === "intervene") {
          if (!snapshot.canIntervene || !command.instruction.trim()) {
            throw new Error("Intervenção não autorizada ou vazia.");
          }
        } else {
          const allowed = {
            pause: session.controles?.pausar,
            resume: session.controles?.retomar,
            cancel: session.controles?.cancelar,
          };
          if (allowed[command.type] !== true) throw new Error("Controle não autorizado.");
        }
      }
      await transport(command, key);
    },
  };
}

export function validateDebateStart(
  input: DebateStartInput,
  snapshot: DebateWorkspaceSnapshot,
): string[] {
  const errors: string[] = [];
  if (!snapshot.canStart || !snapshot.inventoryComplete || snapshot.session) {
    errors.push("A abertura exige autorização, autos completos e ausência de sessão ativa.");
  }
  for (const role of debateRoles) {
    const selection = input.selections[role];
    const provider = snapshot.providers.find((item) => item.id === selection?.providerId);
    if (
      !provider?.oficial ||
      !provider.modelos.some((model) => model.id === selection?.modelId && model.autorizado)
    ) {
      errors.push(`Selecione um modelo autorizado para ${role}.`);
    }
  }
  const providers = [
    input.selections.defesa.providerId,
    input.selections.critico.providerId,
    input.selections.avaliador.providerId,
  ];
  if (
    new Set(providers).size !== 3 ||
    input.selections.auditor.providerId === input.selections.defesa.providerId
  ) {
    errors.push(
      "Defesa, Crítico e Avaliador exigem provedores distintos. Auditor deve usar provedor diferente da Defesa.",
    );
  }
  for (const [value, max, label] of [
    [input.rounds, snapshot.maxRounds, "Rodadas"],
    [input.maxTokens, snapshot.maxTokens, "Tokens"],
    [input.maxCentavos, snapshot.maxCentavos, "Centavos"],
  ] as const) {
    if (!Number.isSafeInteger(value) || value < 1 || value > max) {
      errors.push(`${label} deve estar entre 1 e ${max}.`);
    }
  }
  return errors;
}
