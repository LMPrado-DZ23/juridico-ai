import type { ProcessConfirmedDeadlineFilter } from "@dz23/contracts";
import { Database } from "@/integrations/supabase/types";
import { z } from "zod";

export type ProcessParty = Database["public"]["Tables"]["process_parties"]["Row"];
export type ProcessEvent = Database["public"]["Tables"]["process_events"]["Row"];
export type ProcessReminder = Database["public"]["Tables"]["process_reminders"]["Row"] & {
  assigned_to_user?: { full_name: string } | null;
};

export type ProcessFee = Database["public"]["Tables"]["process_fees"]["Row"];

export interface ProcessFilters {
  search?: string;
  status?: string;
  priority?: string;
  area?: string;
  responsible_id?: string;
  court?: string;
  subject?: string;
  deadline?: ProcessConfirmedDeadlineFilter;
}

const ProcessRelationSchema = z
  .object({
    id: z.string(),
    name: z.string().nullable().optional(),
    full_name: z.string().nullable().optional(),
  })
  .passthrough();

/** Contrato mínimo consumido pela lista. A autorização e o tenant são server-side. */
export const ProcessListItemSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    process_number: z.string().nullable().optional(),
    court: z.string().nullable().optional(),
    court_branch: z.string().nullable().optional(),
    status: z.string(),
    priority: z.string().nullable().optional(),
    created_at: z.string(),
    client_id: z.string().nullable().optional(),
    class_id: z.string().nullable().optional(),
    subject_id: z.string().nullable().optional(),
    responsible_user_id: z.string().nullable().optional(),
    client: ProcessRelationSchema.nullable().optional(),
    responsible: ProcessRelationSchema.nullable().optional(),
    class: ProcessRelationSchema.nullable().optional(),
    subject: ProcessRelationSchema.nullable().optional(),
    value: z.number().nullable().optional(),
  })
  .passthrough();

export const ProcessDetailSchema = ProcessListItemSchema.extend({
  description: z.string().nullable().optional(),
  area: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

/** Modelo de domínio devolvido pela API; não depende da tabela legada do Supabase. */
export type Process = z.infer<typeof ProcessDetailSchema>;

export const ProcessListResponseSchema = z.union([
  z.array(ProcessListItemSchema),
  z
    .object({
      items: z.array(ProcessListItemSchema),
      total: z.number().int().nonnegative().nullable().optional(),
    })
    .passthrough(),
]);

export type ProcessListResponse = z.infer<typeof ProcessListResponseSchema>;

export const ProcessResponsibleSchema = z.object({ id: z.string(), full_name: z.string() });
export type ProcessResponsible = z.infer<typeof ProcessResponsibleSchema>;

export interface ProcessFormData {
  title: string;
  process_number: string;
  client_id: string;
  court: string;
  court_branch: string;
  class_id?: string;
  subject_id?: string;
  status: string;
  priority: string;
  responsible_user_id?: string;
  area?: string;
  value?: number | null;
  description?: string;
}

/** Catálogo proposto para seleção no formulário de processos. */
export const ProcessLookupOptionSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
  name: z.string().trim().min(1).max(200),
});
export type ProcessLookupOption = z.infer<typeof ProcessLookupOptionSchema>;

export const ProcessLookupResponseSchema = z
  .object({
    usuario_id: z.string().min(1),
    empresa_id: z.string().min(1),
    completo: z.literal(true),
    items: z.array(ProcessLookupOptionSchema).max(5000),
  })
  .refine((value) => new Set(value.items.map((item) => item.id)).size === value.items.length, {
    message: "Identificadores duplicados no catálogo.",
  });
