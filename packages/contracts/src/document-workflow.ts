import { z } from "zod";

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

const CitationLinkSchema = z
  .object({
    citacao: z.string().min(1),
    fonte: z.string().optional(),
    pagina: z.number().int().positive().optional(),
    versao_fonte: z.string().optional(),
    estado: CitationStateSchema.optional(),
  })
  .passthrough();

export const ApprovalQueueItemSchema = z
  .object({
    minuta_id: z.string().min(1),
    titulo: z.string().optional(),
    versao_exata: z.number().int().nonnegative().optional(),
    hash_canonico: z.string().min(1).optional(),
    vinculos_citacao: z.array(CitationLinkSchema).optional(),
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
    decidido_em: z.iso.datetime(),
  })
  .strict();

export const DraftVersionSchema = z
  .object({
    id: z.string().min(1),
    minuta_id: z.string().min(1),
    version: z.number().int().positive(),
    label: z.string().min(1),
    content: z.string(),
    hash_canonico: z.string().min(1),
    created_at: z.iso.datetime(),
    is_current: z.boolean(),
    is_approved: z.boolean(),
  })
  .strict();

export const DraftCitationSchema = z
  .object({
    id: z.string().min(1),
    text: z.string().min(1),
    source_label: z.string().min(1),
    page: z.number().int().positive().nullable(),
    state: CitationStateSchema,
    reason: z.string().min(1),
  })
  .strict();

export const RequestOptionSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    support: z.enum(["com suporte", "sem suporte", "incompatível"]),
    factors: z.array(z.string().min(1)),
    strength: z.enum(["forte", "média", "fraca", "não avaliável"]),
  })
  .strict();

export const ExportStatusSchema = z.enum([
  "indisponível",
  "rascunho",
  "bloqueada",
  "pronta_para_revisão",
]);

export const DraftWorkflowPreviewSchema = z
  .object({
    version: DraftVersionSchema,
    citations: z.array(DraftCitationSchema),
    requests: z.array(RequestOptionSchema),
    export_status: ExportStatusSchema,
    approval_blockers: z.array(z.string().min(1)),
  })
  .strict();

export type CitationState = z.infer<typeof CitationStateSchema>;
export type ApprovalQueueItem = z.infer<typeof ApprovalQueueItemSchema>;
export type ApprovalQueue = z.infer<typeof ApprovalQueueSchema>;
export type HumanDecisionResponse = z.infer<typeof HumanDecisionResponseSchema>;
export type DraftVersion = z.infer<typeof DraftVersionSchema>;
export type DraftCitation = z.infer<typeof DraftCitationSchema>;
export type RequestOption = z.infer<typeof RequestOptionSchema>;
export type ExportStatus = z.infer<typeof ExportStatusSchema>;
export type DraftWorkflowPreview = z.infer<typeof DraftWorkflowPreviewSchema>;
