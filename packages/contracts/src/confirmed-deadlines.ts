import { z } from "zod";
import { ProcessDeadlineCivilDateSchema } from "./process-deadline-filter";

export const ConfirmedDeadlineCreateSchema = z
  .object({
    id: z.string().uuid(),
    due_date: ProcessDeadlineCivilDateSchema,
    confirmed: z.literal(true),
  })
  .strict();

export const ConfirmedDeadlineSchema = z
  .object({
    id: z.string().uuid(),
    due_date: ProcessDeadlineCivilDateSchema,
    confirmed_at: z.string().datetime({ offset: true }),
    revoked_at: z.string().datetime({ offset: true }).nullable(),
  })
  .strict();
export type ConfirmedDeadline = z.infer<typeof ConfirmedDeadlineSchema>;
export const ConfirmedDeadlinePageSchema = z.object({
  items: ConfirmedDeadlineSchema.array().max(100),
  total: z.number().int().nonnegative(),
  can_confirm: z.boolean(),
}).strict();
