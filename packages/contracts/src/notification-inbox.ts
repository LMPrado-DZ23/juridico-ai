import { z } from "zod";

// Proposta W-1. A API deve confirmar os caminhos e o escopo em W-2.
export const NOTIFICATION_INBOX_PATH = "/api/v1/notificacoes";
export const NotificationIdSchema = z.string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/);
const notificationScope = {
  userId: z.string().min(1).max(128),
  companyId: z.string().min(1).max(128),
};
export const NotificationItemSchema = z.object({
  id: NotificationIdSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(2000),
  createdAt: z.string().datetime({ offset: true }),
  read: z.boolean(),
}).strict();
export const NotificationPageSchema = z.object({
  ...notificationScope,
  items: z.array(NotificationItemSchema).max(100),
  next: z.string().min(1).max(512).optional(),
}).strict();
export const NotificationReadSchema = z.object({
  ...notificationScope,
  id: NotificationIdSchema,
  read: z.literal(true),
}).strict();
export type NotificationItem = z.infer<typeof NotificationItemSchema>;
