import { z } from "zod";

/** Contratos compartilhados entre web e mobile; regras de autorização continuam server-side. */
export const StoredSessionSchema = z
  .object({ accessToken: z.string().min(1), expiresAt: z.string().datetime() })
  .strict();

export const CitationStateSchema = z.enum([
  "CONFIRMADA",
  "SUBSTITUÍVEL",
  "FORÇADA",
  "INEXISTENTE",
  "REVOGADA",
  "CONTRADITÓRIA",
  "INDISPONÍVEL",
  "NÃO CONFIRMADA",
]);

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
  CaseCreateSchema,
  CaseDetailSchema,
  CaseItemSchema,
  CaseListSchema,
  CaseRelationSchema,
  CaseUpdateSchema,
  FileInventorySchema,
  InventoryResponseSchema,
  PageInventorySchema,
  UploadCompleteResponseSchema,
  UploadCreateRequestSchema,
  UploadPartResponseSchema,
  UploadPartRegisterRequestSchema,
  UploadPartStateResponseSchema,
  UploadPresignResponseSchema,
  UploadReconcileResponseSchema,
  UploadResumeResponseSchema,
  UploadSessionResponseSchema,
} from "./case-management";
export type {
  CaseCreate,
  CaseDetail,
  CaseItem,
  CaseList,
  CaseRelation,
  CaseUpdate,
  InventoryResponse,
  UploadCompleteResponse,
  UploadCreateRequest,
  UploadPartResponse,
  UploadPartRegisterRequest,
  UploadPartStateResponse,
  UploadPresignResponse,
  UploadReconcileResponse,
  UploadResumeResponse,
  UploadSessionResponse,
} from "./case-management";
