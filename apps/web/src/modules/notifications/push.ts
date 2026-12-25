export const pushEvents = [
  "aprovacao_pendente",
  "aprovacao_devolvida",
  "prazo_proximo",
  "inventario_concluido",
  "inventario_falhou",
  "debate_concluido",
  "debate_teto",
  "convite",
  "conexao_revogada",
] as const;

export type PushEvent = (typeof pushEvents)[number];
export type PushPreferences = Readonly<Record<PushEvent, boolean>>;

// Porta para o contrato autenticado de W-2. O servidor determina empresa,
// usuário e sessão. Nenhum identificador de empresa vem do navegador.
export interface PushPort {
  readonly publicVapidKey: string;
  saveSubscription(
    subscription: PushSubscriptionJSON,
    preferences: PushPreferences,
    signal: AbortSignal,
  ): Promise<void>;
  removeSubscription(endpoint: string, signal: AbortSignal): Promise<void>;
}

// O adaptador autenticado traduz somente o conflito de titularidade do servidor.
export class PushOwnershipConflict extends Error {}
export class PushRenewalError extends Error {}

export function pushCapability() {
  if (typeof navigator === "undefined" || typeof window === "undefined")
    return "unsupported" as const;
  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true);
  if (ios && !installed) return "install_required" as const;
  if (
    !window.isSecureContext ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  )
    return "unsupported" as const;
  return "supported" as const;
}

function vapidBytes(key: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(key)) throw new Error("Configuração de notificações inválida.");
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  const decoded = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  const bytes = Uint8Array.from(decoded, (character) => character.charCodeAt(0));
  if (bytes.length !== 65 || bytes[0] !== 4)
    throw new Error("Configuração de notificações inválida.");
  return bytes;
}

export async function enablePush(
  port: PushPort,
  preferences: PushPreferences,
  signal: AbortSignal,
) {
  if (pushCapability() !== "supported" || signal.aborted)
    throw new Error("Notificações indisponíveis.");
  const key = vapidBytes(port.publicVapidKey);
  // A chamada deve acontecer diretamente no gesto do usuário.
  const permission = await Notification.requestPermission();
  if (permission !== "granted" || signal.aborted) throw new Error("Permissão não concedida.");
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration || signal.aborted) throw new Error("Aplicativo ainda não está pronto.");
  const existing = await registration.pushManager.getSubscription();
  const existingKey = existing?.options.applicationServerKey;
  const sameKey =
    existingKey != null &&
    new Uint8Array(existingKey).length === key.length &&
    new Uint8Array(existingKey).every((byte, index) => byte === key[index]);
  const previous = sameKey ? existing : null;
  let subscription = previous;
  let retired = false;
  try {
    if (existing && !sameKey) {
      if (!(await existing.unsubscribe())) throw new Error("Não foi possível renovar a inscrição.");
      retired = true;
    }
    if (!subscription) {
      if (signal.aborted) throw new Error("Sessão encerrada.");
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: key,
      });
    }
    try {
      await port.saveSubscription(subscription.toJSON(), preferences, signal);
    } catch (error) {
      if (!(error instanceof PushOwnershipConflict) || !previous || signal.aborted) throw error;
      if (!(await previous.unsubscribe())) throw error;
      retired = true;
      subscription = null;
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: key,
      });
      await port.saveSubscription(subscription.toJSON(), preferences, signal);
    }
    if (signal.aborted) throw new Error("Sessão encerrada.");
  } catch (error) {
    // Uma inscrição criada nesta tentativa não deve sobreviver à falha.
    if (subscription && subscription !== previous)
      await subscription.unsubscribe().catch(() => false);
    if (retired)
      throw new PushRenewalError("A inscrição anterior foi removida. Ative os avisos novamente.");
    throw error;
  }
}

export async function disablePush(port: PushPort, signal: AbortSignal) {
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  await port.removeSubscription(subscription.endpoint, signal);
  if (!(await subscription.unsubscribe()))
    throw new Error("Não foi possível remover a inscrição local.");
}
