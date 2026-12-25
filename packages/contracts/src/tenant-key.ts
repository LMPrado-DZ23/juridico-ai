import { z } from "zod";

// Proposta de contrato W1-RQ48. A lista efetiva e a autorização são do servidor.
export const ProviderSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "deepseek",
]);
// Identificadores históricos só podem ser usados para consultar e excluir credenciais existentes.
export const HistoricalProviderSchema = z
  .string()
  .regex(/^[a-z][a-z0-9_-]{0,63}$/);
export const KeyActionSchema = z.enum(["cadastrar", "trocar", "apagar"]);
const keySuffixPattern = /^[!-~]{4}$/;
export const KeyViewSchema = z
  .object({
    provedor: HistoricalProviderSchema,
    ultimos_quatro: z.string().regex(keySuffixPattern),
  })
  .strict();
export const KeyOverviewSchema = z
  .object({
    versao_contrato: z.literal(1),
    provedores_permitidos: z.array(ProviderSchema),
    tipos_conta_permitidos: z
      .object({
        openai: z.array(z.string().min(1).max(120)).optional(),
        anthropic: z.array(z.string().min(1).max(120)).optional(),
        google: z.array(z.string().min(1).max(120)).optional(),
        deepseek: z.array(z.string().min(1).max(120)).optional(),
      })
      .strict(),
    chaves: z.array(KeyViewSchema),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (new Set(value.provedores_permitidos).size !== value.provedores_permitidos.length) {
      ctx.addIssue({ code: "custom", path: ["provedores_permitidos"], message: "Provedor duplicado." });
    }
    if (new Set(value.chaves.map((key) => key.provedor)).size !== value.chaves.length) {
      ctx.addIssue({ code: "custom", path: ["chaves"], message: "Chave duplicada por provedor." });
    }
  });
export const KeyChallengeRequestSchema = z.discriminatedUnion("acao", [
  z
    .object({ acao: z.enum(["cadastrar", "trocar"]), provedor: ProviderSchema })
    .strict(),
  z
    .object({ acao: z.literal("apagar"), provedor: HistoricalProviderSchema })
    .strict(),
]);
export const KeyChallengeSchema = z
  .object({
    desafio_id: z.string().min(1),
  })
  .strict();
const KeyWriteSchema = z
  .object({
    acao: z.enum(["cadastrar", "trocar"]),
    provedor: ProviderSchema,
    desafio_id: z.string().min(1),
    codigo_mfa: z.string().regex(/^\d{6}$/),
    chave: z
      .string()
      .min(8)
      .max(4096)
      .refine((value) => !/\p{Cc}/u.test(value), "A chave não pode conter caracteres de controle.")
      .refine((value) => value.trim().length >= 8 && keySuffixPattern.test(value.slice(-4))),
    aceite_lgpd: z
      .object({
        tipo_conta: z.string().min(1).max(120),
        sem_treinamento: z.literal(true),
        retencao: z.literal(true),
        contrato: z.literal(true),
        transferencia: z.literal(true),
      })
      .strict(),
  })
  .strict();
export const KeyMutationSchema = z.union([
  KeyWriteSchema,
  z
    .object({
      acao: z.literal("apagar"),
      provedor: HistoricalProviderSchema,
      desafio_id: z.string().min(1),
      codigo_mfa: z.string().regex(/^\d{6}$/),
    })
    .strict(),
]);
export const KeyMutationResponseSchema = z
  .object({ status: z.literal("CONCLUIDO") })
  .strict();
export type Provider = z.infer<typeof ProviderSchema>;
export type KeyAction = z.infer<typeof KeyActionSchema>;
export type KeyOverview = z.infer<typeof KeyOverviewSchema>;
export type KeyMutation = z.infer<typeof KeyMutationSchema>;
