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
    for (const [provider, types] of Object.entries(
      value.tipos_conta_permitidos,
    )) {
      if (types && new Set(types).size !== types.length) {
        ctx.addIssue({
          code: "custom",
          path: ["tipos_conta_permitidos", provider],
          message: "Tipo de conta duplicado.",
        });
      }
    }
    if (
      new Set(value.provedores_permitidos).size !==
      value.provedores_permitidos.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["provedores_permitidos"],
        message: "Provedor duplicado.",
      });
    }
    if (
      new Set(value.chaves.map((key) => key.provedor)).size !==
      value.chaves.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["chaves"],
        message: "Chave duplicada por provedor.",
      });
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
    usuario_id: z.string().min(1),
    empresa_id: z.string().min(1),
    acao: KeyActionSchema,
    provedor: HistoricalProviderSchema,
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
      .refine(
        (value) => !/\p{Cc}/u.test(value),
        "A chave não pode conter caracteres de controle.",
      )
      .refine(
        (value) =>
          value.trim().length >= 8 && keySuffixPattern.test(value.slice(-4)),
      ),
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

/** Proposta RQ48. O servidor deve validar usuário e empresa autenticados antes de cada efeito.
 * A reserva expirada torna-se terminal e nunca pode executar ou ser reutilizada.
 * Reservas sem primeiro envio expiram automaticamente. A consulta retorna estado terminal
 * após expiração e o servidor rejeita qualquer envio tardio para o mesmo identificador.
 * A exclusão por empresa é atômica entre usuários, sessões e abas. Uma operação de outro
 * administrador produz bloqueada=true e operacao=null, sem revelar sua identidade ou ID.
 * O desafio MFA deve pertencer à sessão, usuário, empresa e ação, expirar e ser consumido
 * uma única vez. O primeiro envio vincula o ID ao conteúdo imutável, inclusive ao desafio.
 * Repetições idênticas retornam o mesmo resultado e conteúdo divergente é rejeitado.
 * A consulta deve fechar IDs desconhecidos de forma terminal, impedindo execução tardia.
 */
export const KeyOperationIdSchema = z.string().uuid();
export const KeyOperationReserveSchema = z.discriminatedUnion("acao", [
  z
    .object({
      operacao_id: KeyOperationIdSchema,
      desafio_id: z.string().min(1),
      acao: z.enum(["cadastrar", "trocar"]),
      provedor: ProviderSchema,
    })
    .strict(),
  z
    .object({
      operacao_id: KeyOperationIdSchema,
      desafio_id: z.string().min(1),
      acao: z.literal("apagar"),
      provedor: HistoricalProviderSchema,
    })
    .strict(),
]);
export const KeyOperationScopeSchema = z
  .object({
    usuario_id: z.string().min(1),
    empresa_id: z.string().min(1),
  })
  .strict();
export const KeyOperationResultSchema = z
  .object({
    operacao_id: KeyOperationIdSchema,
    usuario_id: z.string().min(1),
    empresa_id: z.string().min(1),
    status: z.enum(["PENDENTE", "CONCLUIDO", "REJEITADO"]),
  })
  .strict();
export const KeyScopedOverviewSchema = z
  .object({
    usuario_id: z.string().min(1),
    empresa_id: z.string().min(1),
    resumo: KeyOverviewSchema,
  })
  .strict();
export const KeyOperationCurrentSchema = z
  .object({
    usuario_id: z.string().min(1),
    empresa_id: z.string().min(1),
    bloqueada: z.boolean(),
    operacao: KeyOperationResultSchema.nullable(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.operacao &&
      (!value.bloqueada ||
        value.operacao.status !== "PENDENTE" ||
        value.operacao.usuario_id !== value.usuario_id ||
        value.operacao.empresa_id !== value.empresa_id)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["operacao"],
        message: "Operação fora do escopo atual.",
      });
    }
  });
export const KeyOperationSubmitSchema = z
  .object({
    operacao_id: KeyOperationIdSchema,
    operacao: KeyMutationSchema,
  })
  .strict();
export type KeyOperationResult = z.infer<typeof KeyOperationResultSchema>;
