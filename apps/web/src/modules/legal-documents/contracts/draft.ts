import { z } from "zod";
import { CitationStateSchema } from "@dz23/contracts";
import {
  ApprovalQueueItemSchema as SharedApprovalQueueItemSchema,
  ApprovalQueueSchema as SharedApprovalQueueSchema,
  HumanDecisionResponseSchema as SharedHumanDecisionResponseSchema,
} from "@dz23/contracts";

const LinkSchema = z
  .object({ name: z.string().optional(), title: z.string().optional() })
  .passthrough();

// Referências navegáveis devem permanecer na origem da aplicação.
export const DraftReferencePathSchema = z.string().refine((path) => {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
  if (
    [...path].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
  )
    return false;
  if (/%(?:2f|5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(path)) return false;
  try {
    return new URL(path, "https://dz23.invalid").origin === "https://dz23.invalid";
  } catch {
    return false;
  }
}, "Referência deve apontar para um caminho interno");

export const LegalDraftSchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    content: z.string().default(""),
    category: z.string(),
    version: z.number().int().nonnegative().optional(),
    status: z.string(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
    client: LinkSchema.optional(),
    process: LinkSchema.optional(),
    citation_states: z.array(z.string()).optional(),
    citation_references: z
      .array(
        z
          .object({
            id: z.string().min(1),
            label: z.string().min(1),
            source: z.string().min(1),
            page: z.number().int().positive(),
            version: z.string().optional(),
            state: z.string().min(1),
            pagina_url: DraftReferencePathSchema.optional(),
          })
          .strict(),
      )
      .optional(),
    exportable: z.boolean().optional(),
  })
  .passthrough();

export const DraftListSchema = z
  .union([z.array(LegalDraftSchema), z.object({ items: z.array(LegalDraftSchema) })])
  .transform((value) => (Array.isArray(value) ? value : value.items));

export const DraftTemplateSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    category: z.string(),
    content: z.string().default(""),
  })
  .passthrough();

export const DraftTemplateListSchema = z
  .union([z.array(DraftTemplateSchema), z.object({ items: z.array(DraftTemplateSchema) })])
  .transform((value) => (Array.isArray(value) ? value : value.items));

export const DraftVersionSchema = z
  .object({
    id: z.string().min(1),
    draft_id: z.string().min(1),
    content: z.string(),
    version: z.number().int().nonnegative(),
    created_at: z.string().optional(),
  })
  .passthrough();

export const DraftVersionListSchema = z
  .union([z.array(DraftVersionSchema), z.object({ items: z.array(DraftVersionSchema) })])
  .transform((value) => (Array.isArray(value) ? value : value.items));

export const CitationStatusSchema = CitationStateSchema;

export const DraftMutationResultSchema = z
  .object({
    id: z.string().optional(),
    status: z.string().optional(),
    message: z.string().optional(),
    export_url: z.string().url().optional(),
  })
  .passthrough();

export const ApprovalQueueItemSchema = SharedApprovalQueueItemSchema;
export const ApprovalQueueSchema = SharedApprovalQueueSchema;
export const HumanDecisionResponseSchema = SharedHumanDecisionResponseSchema;

export const ManifestResponseSchema = z
  .object({
    versao: z.number().int().nonnegative(),
    hash_canonico: z.string().min(1),
    modelos: z.array(
      z
        .object({
          papel: z.string().min(1),
          provedor: z.string().min(1),
          solicitado: z.string().min(1),
          retornado: z.string().min(1),
        })
        .strict(),
    ),
    prompts: z.array(z.string().min(1)),
    fontes: z.array(
      z
        .object({
          fonte: z.string().min(1),
          pagina: z.number().int().positive().optional(),
          versao: z.string().min(1).optional(),
        })
        .strict(),
    ),
    citacoes: z.array(
      z
        .object({
          citacao: z.string().min(1),
          estado: z.string().min(1),
          fonte: z.string().min(1).optional(),
          pagina: z.number().int().positive().optional(),
        })
        .strict(),
    ),
    politica_alcada_versao: z.string().min(1),
    eventos_mfa: z.array(z.string().min(1)),
    aceites: z.array(z.string().min(1)),
    liberacoes: z.array(z.string().min(1)),
    trilha: z
      .object({ hash: z.string().min(1), assinado: z.literal(true), ancorado: z.literal(true) })
      .strict(),
    atualizado_em: z.string().datetime(),
  })
  .strict();

export function canExportDraft(input: {
  status: string;
  citationStates?: string[];
  exportable?: boolean;
}): boolean {
  const citationStates = input.citationStates;
  return (
    input.status === "aprovado" &&
    input.exportable === true &&
    Array.isArray(citationStates) &&
    citationStates.length > 0 &&
    citationStates.every((state) => state === "CONFIRMADA" || state === "SUBSTITUÍVEL")
  );
}

export type DraftApiItem = z.infer<typeof LegalDraftSchema>;
export type DraftTemplateApiItem = z.infer<typeof DraftTemplateSchema>;
export type DraftVersionApiItem = z.infer<typeof DraftVersionSchema>;
