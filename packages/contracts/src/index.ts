import { z } from "zod";
import { ApprovalHashSchema, ApprovalOpaqueIdSchema } from "./approval-canonical";
import { CitationStateSchema } from "./citation-state";
export { CitationStateSchema } from "./citation-state";
export * from "./approval-canonical";
export * from "./draft-workspace";
export * from "./draft-reference-path";
export {
  PUSH_PREFERENCES_PATH,
  PushEventSchema,
  PushPreferencesSchema,
  PushEndpointSchema,
  PushPublicKeySchema,
  PushSubscriptionSchema,
  PushStatusRequestSchema,
  PushStatusSchema,
  PushSaveSchema,
  PushRemoveSchema,
  PushMutationResultSchema,
  type PushPreferences,
} from "./push-preferences";
export {
  PROFILE_EDIT_PATH,
  ProfileEditInputSchema,
  ProfileEditResponseSchema,
  type ProfileEditInput,
  type ProfileEditResponse,
} from "./profile-edit";

/** Contratos compartilhados entre web e mobile; regras de autorização continuam server-side. */
export const StoredSessionSchema = z
  .object({ accessToken: z.string().min(1), expiresAt: z.string().datetime() })
  .strict();

export const ApprovalQueueItemSchema = z
  .object({
    minuta_id: z.string().min(1),
    titulo: z.string().optional(),
    versao_exata: z.number().int().nonnegative().optional(),
    hash_canonico: z.string().min(1).optional(),
    vinculos_citacao: z
      .array(
        z
          .object({
            citacao: z.string().min(1),
            fonte: z.string().optional(),
            pagina: z.number().int().positive().optional(),
            versao_fonte: z.string().optional(),
            estado: CitationStateSchema.optional(),
          })
          .passthrough(),
      )
      .optional(),
    alcada: z.string().optional(),
    limite_autorizado_reais: z.number().nonnegative().optional(),
    teses_descartadas: z.array(z.string()).optional(),
    instrucao: z.string().optional(),
  })
  .passthrough();

export const ApprovalQueueSchema = z.union([
  z.array(ApprovalQueueItemSchema),
  z.object({ items: z.array(ApprovalQueueItemSchema) }),
]);

/** Contrato proposto para leitura da fila vinculada à empresa. */
export const ApprovalQueueReadItemSchema = ApprovalQueueItemSchema.extend({
  minuta_id: ApprovalOpaqueIdSchema,
  versao_exata: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  hash_canonico: ApprovalHashSchema,
  company_id: ApprovalOpaqueIdSchema.optional(),
});

export const ApprovalQueueReadSchema = z
  .object({
    company_id: ApprovalOpaqueIdSchema,
    items: z.array(ApprovalQueueReadItemSchema),
  })
  .superRefine((queue, context) => {
    const ids = new Set<string>();
    queue.items.forEach((item, index) => {
      if (
        item.company_id !== undefined &&
        item.company_id !== queue.company_id
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["items", index, "company_id"],
          message: "Empresa do item divergente da empresa da fila.",
        });
      }
      if (ids.has(item.minuta_id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["items", index, "minuta_id"],
          message: "Identificador de minuta duplicado.",
        });
      }
      ids.add(item.minuta_id);
    });
  });

/** A empresa esperada vem da sessão e não é enviada como parâmetro. */
export function approvalQueueForCompanySchema(companyId: string) {
  return ApprovalQueueReadSchema.refine(
    (queue) => queue.company_id === companyId,
    {
      path: ["company_id"],
      message: "Empresa da fila divergente da identidade autenticada.",
    },
  );
}

export type ApprovalQueueReadItem = z.infer<typeof ApprovalQueueReadItemSchema>;

export const HumanDecisionResponseSchema = z
  .object({
    status: z.enum(["aprovado", "devolvido", "rejeitado", "pendente"]),
    decision_id: z.string().min(1),
    versao_exata: z.number().int().nonnegative(),
    hash_canonico: z.string().min(1),
    hash_trilha: z.string().min(1),
    evento_mfa_id: z.string().min(1),
    decidido_em: z.string().datetime(),
  })
  .strict();

export type StoredSession = z.infer<typeof StoredSessionSchema>;
export type ApprovalQueueItem = z.infer<typeof ApprovalQueueItemSchema>;
export type ApprovalQueue = z.infer<typeof ApprovalQueueSchema>;
export type HumanDecisionResponse = z.infer<typeof HumanDecisionResponseSchema>;
export {
  NotificationIdSchema,
  NotificationItemSchema,
  NotificationPageSchema,
  NotificationReadSchema,
  NOTIFICATION_INBOX_PATH,
  type NotificationItem,
} from "./notification-inbox";

export {
  PilotProfileSchema,
  PILOT_PROFILE_PATH,
  type PilotProfile,
} from "./auth-profile";
export * from "./tenant-key";
export * from "./process-deadline-filter";
export * from "./process-search";
export * from "./confirmed-deadlines";
export * from "./fiscal";
