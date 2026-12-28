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

export class PushRemovalPending extends Error {
  constructor(readonly endpoint: string) {
    super("A remoção no servidor foi confirmada. Falta remover a inscrição local.");
  }
}
export class PushUncertainError extends Error {}
export class PushBusyError extends Error {}

// O bloqueio em memória sobrevive à remontagem da tela. A divulgação entre abas
// é uma otimização local e pode ser perdida ao fechar ou abrir uma aba.
let uncertainMutation = false;
let channel: BroadcastChannel | undefined;
export function observePushUncertainty(listener?: () => void) {
  if (typeof window === "undefined") return () => {};
  if (!channel && typeof window.BroadcastChannel === "function") {
    try {
      channel = new window.BroadcastChannel("dz23-push-state");
      channel.onmessage = (event: MessageEvent<unknown>) => {
        if (event.data === "uncertain") {
          uncertainMutation = true;
          window.dispatchEvent?.(new Event("dz23-push-uncertain"));
        }
      };
    } catch {
      // A coordenação por Web Locks continua disponível.
    }
  }
  if (listener) window.addEventListener("dz23-push-uncertain", listener);
  return () => {
    if (listener) window.removeEventListener("dz23-push-uncertain", listener);
  };
}
export function isPushUncertain() {
  return uncertainMutation;
}
function markPushUncertain() {
  uncertainMutation = true;
  if (typeof window !== "undefined") window.dispatchEvent?.(new Event("dz23-push-uncertain"));
  try {
    channel?.postMessage("uncertain");
  } catch {
    /* A sinalização é local e opcional. */
  }
}

function requireOnline(signal: AbortSignal) {
  if (signal.aborted || (typeof navigator !== "undefined" && navigator.onLine === false))
    throw new Error("Conexão indisponível.");
}

// Web Locks coordena abas da mesma origem que usam este código. O servidor ainda
// precisa serializar operações entre dispositivos e rejeitar sessões revogadas.
async function withPushLock<T>(signal: AbortSignal, operation: () => Promise<T>): Promise<T> {
  requireOnline(signal);
  observePushUncertainty();
  if (uncertainMutation) throw new PushUncertainError("Reconciliação necessária.");
  if (!navigator.locks) throw new PushBusyError("Coordenação entre abas indisponível.");
  return navigator.locks.request("dz23-push-subscription", { ifAvailable: true }, async (lock) => {
    if (!lock) throw new PushBusyError("Outra aba está alterando as notificações.");
    requireOnline(signal);
    if (uncertainMutation) throw new PushUncertainError("Reconciliação necessária.");
    return operation();
  });
}

// Abortar a espera não comprova cancelamento da operação no servidor.
async function mutatePush(operation: (signal: AbortSignal) => Promise<void>, signal: AbortSignal) {
  requireOnline(signal);
  const controller = new AbortController();
  let rejectWait: (error: Error) => void = () => {};
  const interrupted = new Promise<never>((_, reject) => {
    rejectWait = reject;
  });
  const interrupt = () => {
    controller.abort();
    rejectWait(new PushUncertainError("O resultado no servidor é desconhecido."));
  };
  const timer = setTimeout(interrupt, 15_000);
  signal.addEventListener("abort", interrupt, { once: true });
  try {
    await Promise.race([operation(controller.signal), interrupted]);
  } catch (error) {
    if (error instanceof PushOwnershipConflict) throw error;
    markPushUncertain();
    throw new PushUncertainError("O resultado no servidor é desconhecido.");
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", interrupt);
  }
}

export async function enablePush(
  port: PushPort,
  preferences: PushPreferences,
  signal: AbortSignal,
) {
  if (pushCapability() !== "supported") throw new Error("Notificações indisponíveis.");
  requireOnline(signal);
  if (isPushUncertain()) throw new PushUncertainError("Reconciliação necessária.");
  const key = vapidBytes(port.publicVapidKey);
  // A permissão precisa ser solicitada diretamente no gesto do usuário.
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Permissão não concedida.");
  return withPushLock(signal, async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) throw new Error("Aplicativo ainda não está pronto.");
    const existing = await registration.pushManager.getSubscription();
    requireOnline(signal);
    const existingKey = existing?.options.applicationServerKey;
    const sameKey =
      existingKey != null &&
      new Uint8Array(existingKey).length === key.length &&
      new Uint8Array(existingKey).every((byte, index) => byte === key[index]);
    let subscription = sameKey ? existing : null;
    let retired = false;
    try {
      if (existing && !sameKey) {
        if (!(await existing.unsubscribe()))
          throw new Error("Não foi possível renovar a inscrição.");
        retired = true;
      }
      if (!subscription) {
        requireOnline(signal);
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        });
      }
      try {
        await mutatePush(
          (s) => port.saveSubscription(subscription!.toJSON(), preferences, s),
          signal,
        );
      } catch (error) {
        if (
          !(error instanceof PushOwnershipConflict) ||
          !sameKey ||
          !subscription ||
          signal.aborted
        )
          throw error;
        if (!(await subscription.unsubscribe())) throw error;
        retired = true;
        subscription = null;
        requireOnline(signal);
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        });
        await mutatePush(
          (s) => port.saveSubscription(subscription!.toJSON(), preferences, s),
          signal,
        );
      }
    } catch (error) {
      // Uma gravação incerta pode ter sido aceita. Preserve a inscrição para reconciliação.
      if (error instanceof PushUncertainError) throw error;
      if (subscription && subscription !== existing)
        await subscription.unsubscribe().catch(() => false);
      if (retired)
        throw new PushRenewalError("A inscrição anterior foi removida. Ative os avisos novamente.");
      throw error;
    }
  });
}

export async function disablePush(port: PushPort, signal: AbortSignal) {
  return withPushLock(signal, async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    if (!subscription)
      throw new PushUncertainError("Inscrição local ausente. Verifique o estado no servidor.");
    await mutatePush((s) => port.removeSubscription(subscription.endpoint, s), signal);
    try {
      if (!(await subscription.unsubscribe())) throw new Error("Falha local.");
    } catch {
      throw new PushRemovalPending(subscription.endpoint);
    }
  });
}

// Só usar após confirmação remota nesta sessão. A comparação impede remover
// uma inscrição diferente criada enquanto isso em outra aba.
export async function finishPushRemoval(endpoint: string, signal: AbortSignal) {
  if (signal.aborted) throw new Error("Sessão encerrada.");
  if (!navigator.locks) throw new PushBusyError("Coordenação entre abas indisponível.");
  await navigator.locks.request("dz23-push-subscription", { ifAvailable: true }, async (lock) => {
    if (!lock) throw new PushBusyError("Outra aba está alterando as notificações.");
    if (signal.aborted) throw new Error("Sessão encerrada.");
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) throw new Error("Não foi possível verificar a inscrição local.");
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;
    if (subscription.endpoint !== endpoint) throw new Error("A inscrição local mudou.");
    if (!(await subscription.unsubscribe()))
      throw new Error("Não foi possível remover a inscrição local.");
  });
}
