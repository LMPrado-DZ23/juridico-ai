import { z } from "zod";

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

export const PortalProcessListSchema = z
  .object({
    items: z.array(PortalProcessItemSchema),
    total: z.number().int().nonnegative(),
  })
  .strict();

export type PortalSummary = z.infer<typeof PortalSummarySchema>;
export type PortalProcessItem = z.infer<typeof PortalProcessItemSchema>;
export type PortalProcessList = z.infer<typeof PortalProcessListSchema>;
