import {
  NOTIFICATION_OPERATIONS as operations,
  NotificationListSchema,
  NotificationMutationSchema,
  NotificationPreferencesSchema,
  NotificationSubscriptionSchema,
  NotificationPreferencesUpdateSchema,
  NotificationUnsubscribeSchema,
} from "@dz23/contracts";
import { apiRequest } from "@/services/api-client";

function mutationKey() {
  return { "Idempotency-Key": crypto.randomUUID() };
}

export const notifications = {
  list(cursor?: string) {
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return apiRequest(operations.listar.path + query, { schema: NotificationListSchema });
  },
  preferences() {
    return apiRequest(operations.preferencias.path, { schema: NotificationPreferencesSchema });
  },
  savePreferences(tipos: { id: string; habilitado: boolean }[]) {
    return apiRequest(operations.salvar.path, {
      method: operations.salvar.method,
      body: NotificationPreferencesUpdateSchema.parse({ tipos }),
      headers: mutationKey(),
      schema: NotificationPreferencesSchema,
    });
  },
  markRead(id: string) {
    return apiRequest(operations.ler.path.replace("{id}", encodeURIComponent(id)), {
      method: operations.ler.method,
      headers: mutationKey(),
      schema: NotificationMutationSchema,
    });
  },
  subscribe(subscription: unknown) {
    return apiRequest(operations.inscrever.path, {
      method: operations.inscrever.method,
      body: NotificationSubscriptionSchema.parse(subscription),
      headers: mutationKey(),
      schema: NotificationMutationSchema,
    });
  },
  unsubscribe(endpoint: string) {
    return apiRequest(operations.revogar.path, {
      method: operations.revogar.method,
      body: NotificationUnsubscribeSchema.parse({ endpoint }),
      headers: mutationKey(),
      schema: NotificationMutationSchema,
    });
  },
};

export function pushApplicationKey(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const decoded = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

export async function changePushSubscription(enabled: boolean, publicKey: string) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window))
    throw new Error("Este navegador não oferece notificações push.");
  if (enabled) {
    // Deve ser chamado diretamente a partir da ação do usuário.
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("A permissão de notificações não foi concedida.");
  }
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration)
    throw new Error("Instale ou abra a plataforma com conexão antes de ativar o push.");
  const existing = await registration.pushManager.getSubscription();
  if (!enabled) {
    if (!existing)
      throw new Error("A inscrição local não foi encontrada. Consulte o suporte para revogá-la.");
    await notifications.unsubscribe(existing.endpoint);
    await existing.unsubscribe();
    return;
  }
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: pushApplicationKey(publicKey),
    }));
  try {
    const { endpoint, keys } = subscription.toJSON();
    await notifications.subscribe({ endpoint, keys });
  } catch (error) {
    if (!existing) await subscription.unsubscribe().catch(() => false);
    throw error;
  }
}
