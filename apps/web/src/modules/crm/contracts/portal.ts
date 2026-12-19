import { z } from "zod";

export const PORTAL_PROCESS_PAGE_SIZE = 20;

export const PortalSummarySchema = z
  .object({
    context: z.object({ display_name: z.string().min(1) }).strict(),
    counts: z.object({ processes: z.number().int().nonnegative() }).strict(),
  })
  .strict();

export const PortalProcessItemSchema = z
  .object({
    id: z.string().uuid(),
    title: z.string().min(1),
    process_number: z.string().nullable(),
    court: z.string().nullable(),
    court_branch: z.string().nullable(),
    status: z.string().min(1),
    priority: z.string().nullable(),
    created_at: z.string().datetime({ offset: true }),
    updated_at: z.string().datetime({ offset: true }),
  })
  .strict();

export const PortalProcessPageSchema = z
  .object({
    items: z.array(PortalProcessItemSchema),
    total: z.number().int().nonnegative(),
  })
  .strict()
  .refine((page) => page.items.length <= page.total, {
    message: "A página contém mais itens do que o total informado pela API.",
    path: ["items"],
  });

// Nome legado mantido para não quebrar consumidores do contrato F1-11.
export const PortalProcessListSchema = PortalProcessPageSchema;

export type PortalSummary = z.infer<typeof PortalSummarySchema>;
export type PortalProcessItem = z.infer<typeof PortalProcessItemSchema>;
export type PortalProcessPage = z.infer<typeof PortalProcessPageSchema>;
export type PortalProcessList = PortalProcessPage;
