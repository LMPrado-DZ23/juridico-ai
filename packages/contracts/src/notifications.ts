import { z } from "zod";

const text = z.string().min(1);

// Contratos propostos para W-1. O servidor confirma identidade, escopo e permissões em W-2.
export const NotificationSchema = z
  .object({
    id: text,
    titulo: text,
    descricao: text,
    criada_em: z.string().datetime({ offset: true }),
    lida_em: z.string().datetime({ offset: true }).nullable(),
  })
  .strict();
export const NotificationListSchema = z
  .object({
    items: z.array(NotificationSchema),
    proximo_cursor: z.string().nullable(),
  })
  .strict();
export const NotificationPreferencesSchema = z
  .object({
    tipos: z.array(
      z.object({ id: text, rotulo: text, habilitado: z.boolean() }).strict(),
    ),
    push_disponivel: z.boolean(),
    chave_publica_push: z.string().nullable(),
    inscricao_ativa: z.boolean(),
  })
  .strict();
export const NotificationMutationSchema = z
  .object({ confirmado: z.literal(true) })
  .strict();
export const NotificationSubscriptionSchema = z
  .object({
    endpoint: z.string().url(),
    keys: z.object({ p256dh: text, auth: text }).strict(),
  })
  .strict();
export const NotificationPreferencesUpdateSchema = z
  .object({
    tipos: z.array(z.object({ id: text, habilitado: z.boolean() }).strict()),
  })
  .strict();
export const NotificationUnsubscribeSchema = z
  .object({ endpoint: z.string().url() })
  .strict();
export type NotificationPreferences = z.infer<
  typeof NotificationPreferencesSchema
>;
export const NOTIFICATION_OPERATIONS = {
  listar: {
    method: "GET",
    path: "/api/v1/notificacoes",
    permission: "notificacoes.proprias",
    pagination: "cursor",
  },
  preferencias: {
    method: "GET",
    path: "/api/v1/notificacoes/preferencias",
    permission: "notificacoes.proprias",
  },
  salvar: {
    method: "PUT",
    path: "/api/v1/notificacoes/preferencias",
    permission: "notificacoes.proprias",
    idempotency: true,
  },
  ler: {
    method: "POST",
    path: "/api/v1/notificacoes/{id}/leitura",
    permission: "notificacoes.proprias",
    idempotency: true,
  },
  inscrever: {
    method: "POST",
    path: "/api/v1/notificacoes/push/inscricao",
    permission: "notificacoes.proprias",
    idempotency: true,
  },
  revogar: {
    method: "DELETE",
    path: "/api/v1/notificacoes/push/inscricao",
    permission: "notificacoes.proprias",
    idempotency: true,
  },
} as const;
