import { z } from "zod";

export const PUSH_PREFERENCES_PATH = "/api/v1/notificacoes/push";
export const PushEventSchema = z.enum([
  "aprovacao_pendente",
  "aprovacao_devolvida",
  "prazo_proximo",
  "inventario_concluido",
  "inventario_falhou",
  "debate_concluido",
  "debate_teto",
  "convite",
  "conexao_revogada",
]);
export const PushPreferencesSchema = z
  .object({
    aprovacao_pendente: z.boolean(),
    aprovacao_devolvida: z.boolean(),
    prazo_proximo: z.boolean(),
    inventario_concluido: z.boolean(),
    inventario_falhou: z.boolean(),
    debate_concluido: z.boolean(),
    debate_teto: z.boolean(),
    convite: z.boolean(),
    conexao_revogada: z.boolean(),
  })
  .strict();

function isPushEndpoint(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" && !url.username && !url.password && !url.hash
    );
  } catch {
    return false;
  }
}
// O servidor deve validar também a allowlist e o DNS no momento do envio.
export const PushEndpointSchema = z.string().max(2048).refine(isPushEndpoint);
const base64url = z.string().regex(/^[A-Za-z0-9_-]+$/);
function hasKeyBytes(value: string, length: number, uncompressed = false) {
  try {
    const raw = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    return raw.length === length && (!uncompressed || raw.charCodeAt(0) === 4);
  } catch {
    return false;
  }
}
export const PushPublicKeySchema = base64url.refine((v) =>
  hasKeyBytes(v, 65, true),
);
export const PushSubscriptionSchema = z
  .object({
    endpoint: PushEndpointSchema,
    expirationTime: z.number().finite().nonnegative().nullable().optional(),
    keys: z
      .object({
        p256dh: PushPublicKeySchema,
        auth: base64url.refine((v) => hasKeyBytes(v, 16)),
      })
      .strict(),
  })
  .strict();
const scope = {
  userId: z.string().min(1).max(128),
  companyId: z.string().min(1).max(128),
};
export const PushStatusRequestSchema = z
  .object({ endpoint: PushEndpointSchema.nullable() })
  .strict();
export const PushStatusSchema = z
  .object({
    ...scope,
    enabled: z.boolean(),
    preferences: PushPreferencesSchema,
    publicVapidKey: PushPublicKeySchema,
  })
  .strict();
export const PushSaveSchema = z
  .object({
    subscription: PushSubscriptionSchema,
    preferences: PushPreferencesSchema,
  })
  .strict();
export const PushRemoveSchema = z
  .object({ endpoint: PushEndpointSchema })
  .strict();
export const PushMutationResultSchema = z
  .object({ ...scope, ok: z.literal(true) })
  .strict();
export type PushPreferences = z.infer<typeof PushPreferencesSchema>;
