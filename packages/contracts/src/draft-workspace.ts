import { z } from "zod";
import { ApprovalOpaqueIdSchema } from "./approval-canonical";
import { DraftReferencePathSchema } from "./draft-reference-path";

// Proposta de contrato para W-2. A API deve vincular cada resposta à empresa da sessão.
export const DraftWorkspaceReferenceSchema = z
  .object({
    id: ApprovalOpaqueIdSchema,
    label: z.string().min(1),
    source: z.string().min(1),
    page: z.number().int().positive(),
    version: z.string().optional(),
    state: z.string().min(1),
    pagina_url: DraftReferencePathSchema.optional(),
  })
  .strict();

export const DraftWorkspaceItemSchema = z
  .object({
    company_id: ApprovalOpaqueIdSchema,
    id: ApprovalOpaqueIdSchema,
    title: z.string().min(1),
    category: z.string().min(1),
    version: z.number().int().nonnegative(),
    status: z.string().min(1),
  })
  .strict();

export const DraftWorkspaceVersionSchema = z
  .object({
    company_id: ApprovalOpaqueIdSchema,
    draft_id: ApprovalOpaqueIdSchema,
    version: z.number().int().nonnegative(),
    content: z.string(),
    references: z.array(DraftWorkspaceReferenceSchema),
  })
  .strict();

export const DraftWorkspacePageSchema = z
  .object({
    company_id: ApprovalOpaqueIdSchema,
    items: z.array(DraftWorkspaceItemSchema).max(100),
    next_cursor: z.string().min(1).max(256).nullable(),
  })
  .strict()
  .refine((p) => p.items.every((item) => item.company_id === p.company_id));

export const DraftWorkspaceCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    category: z.string().trim().min(1).max(80),
    content: z.string().min(1).max(1000000),
  })
  .strict();

export const DraftWorkspaceSaveSchema = z
  .object({
    base_version: z.number().int().nonnegative(),
    content: z.string().min(1).max(1000000),
  })
  .strict();

export type DraftWorkspaceItem = z.infer<typeof DraftWorkspaceItemSchema>;
export type DraftWorkspaceVersion = z.infer<typeof DraftWorkspaceVersionSchema>;
export type DraftWorkspaceCreate = z.infer<typeof DraftWorkspaceCreateSchema>;
export type DraftWorkspaceSave = z.infer<typeof DraftWorkspaceSaveSchema>;

export const DraftWorkspaceVersionsPageSchema = z
  .object({
    company_id: ApprovalOpaqueIdSchema,
    draft_id: ApprovalOpaqueIdSchema,
    current_version: z.number().int().nonnegative(),
    items: z.array(DraftWorkspaceVersionSchema).max(100),
    next_cursor: z.string().min(1).max(256).nullable(),
  })
  .strict()
  .refine((p) =>
    p.items.every(
      (v, index) =>
        v.version <= p.current_version &&
        v.company_id === p.company_id &&
        v.draft_id === p.draft_id &&
        (index === 0 || p.items[index - 1]!.version > v.version),
    ),
  );
