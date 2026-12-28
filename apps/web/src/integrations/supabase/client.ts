import { createClient } from "@supabase/supabase-js";
import { isAuthConfigured } from "@/lib/auth-availability";
import type { Database } from "./types";

const logoutSignal = "dz23:legacy-logout-signal";
let generation = 0;
let signalSequence = 0;
let sessionController = new AbortController();
export function legacySessionSignal() {
  synchronizeLegacyLogout();
  return sessionController.signal;
}
let channel: BroadcastChannel | undefined;
let lastLogoutSignal: string | undefined;
let ignoredStoredSignal: string | undefined;
function receiveLogout(id: string, persisted = true) {
  try {
    const current = window.localStorage.getItem(logoutSignal);
    if (persisted && current && current !== id) return;
    if (!persisted) ignoredStoredSignal = current ?? undefined;
  } catch {
    // O canal entre abas permanece disponível sem armazenamento.
  }
  if (id === lastLogoutSignal) return;
  lastLogoutSignal = id;
  const oldClient = client;
  let signOut: Promise<unknown> | undefined;
  try {
    signOut = oldClient?.auth.signOut({ scope: "local" });
  } catch {
    // A limpeza local continua mesmo se o SDK falhar.
  }
  const dispose = clearLegacyAuthMemory(!!signOut);
  if (signOut) {
    let timer: ReturnType<typeof setTimeout>;
    void Promise.race([
      signOut.catch(() => undefined),
      new Promise((resolve) => {
        timer = setTimeout(resolve, 4000);
      }),
    ]).finally(() => {
      clearTimeout(timer);
      dispose?.();
    });
  }
  window.dispatchEvent(new Event("dz23:legacy-session-invalidated"));
}

function synchronizeLegacyLogout() {
  if (typeof window === "undefined") return;
  try {
    const id = window.localStorage.getItem(logoutSignal);
    if (id && id !== lastLogoutSignal && id !== ignoredStoredSignal) receiveLogout(id);
  } catch {
    // O canal entre abas continua disponível quando o armazenamento é bloqueado.
  }
}
type Client = ReturnType<typeof createSupabaseClient>;
type Auth = Client["auth"];
type AuthCallback = Parameters<Auth["onAuthStateChange"]>[0];
type Subscription = ReturnType<Auth["onAuthStateChange"]>["data"]["subscription"];

let client: Client | undefined;
let retireStorage: ((deferClear?: boolean) => () => void) | undefined;
const listeners = new Set<{ callback: AuthCallback; subscription?: Subscription }>();

function createSupabaseClient() {
  if (typeof window === "undefined" || !isAuthConfigured) {
    throw new Error("Autenticação indisponível neste ambiente.");
  }
  if (!channel) {
    try {
      const probe = `${logoutSignal}:probe`;
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
    } catch {
      throw new Error("Autenticação indisponível sem comunicação segura entre abas.");
    }
  }
  const memory = new Map<string, string>();
  let active = true;
  const memoryStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (active) memory.set(key, value);
    },
    removeItem: (key: string) => {
      if (active) memory.delete(key);
    },
  };
  // A chave é local à página e não depende de randomUUID.
  const storageKey = `dz23-legacy-${generation}-${Math.random().toString(36).slice(2)}`;
  try {
    const project = new URL(import.meta.env.VITE_SUPABASE_URL).hostname.split(".")[0];
    const key = `sb-${project}-auth-token`;
    for (const suffix of ["", "-code-verifier", "-user"])
      window.localStorage.removeItem(key + suffix);
  } catch {
    // O navegador pode bloquear o armazenamento persistente.
  }
  const instance = createClient<Database>(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY,
    {
      auth: {
        storage: memoryStorage,
        storageKey,
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        experimental: { passkey: true },
      },
    },
  );
  retireStorage = (deferClear = false) => {
    active = false;
    if (!deferClear) memory.clear();
    return () => memory.clear();
  };
  return instance;
}

function bindListener(
  listener: { callback: AuthCallback; subscription?: Subscription },
  instance: Client,
) {
  const ticket = generation;
  listener.subscription = instance.auth.onAuthStateChange((event, session) => {
    if (ticket !== generation || client !== instance) return;
    try {
      return Promise.resolve(listener.callback(event, session)).catch(() => {});
    } catch {
      // Um assinante não deve interromper a entrega aos demais.
    }
  }).data.subscription;
}

function currentClient(): Client {
  synchronizeLegacyLogout();
  if (!client) {
    client = createSupabaseClient();
    for (const listener of listeners) bindListener(listener, client);
  }
  return client;
}

export function clearLegacyAuthMemory(deferClear = false) {
  sessionController.abort();
  sessionController = new AbortController();
  const hadClient = !!client;
  const retiringClient = client;
  try {
    retiringClient?.realtime?.disconnect();
    if (retiringClient?.removeAllChannels) void retiringClient.removeAllChannels().catch(() => {});
  } catch {
    // Uma falha de transporte não pode impedir a limpeza da sessão.
  }
  generation++;
  const dispose = retireStorage?.(deferClear);
  retireStorage = undefined;
  client = undefined;
  for (const listener of listeners) {
    listener.subscription?.unsubscribe();
    listener.subscription = undefined;
  }
  if (hadClient) {
    for (const listener of [...listeners]) {
      try {
        void Promise.resolve(listener.callback("SIGNED_OUT", null)).catch(() => {});
      } catch {
        // Um consumidor não deve impedir a invalidação dos demais.
      }
    }
  }
  return dispose;
}

export function broadcastLegacyLogout() {
  const id = `${Date.now()}-${++signalSequence}-${Math.random()}`;
  lastLogoutSignal = id;
  let persisted = false;
  try {
    // Valores distintos também em chamadas no mesmo milissegundo.
    window.localStorage.setItem(logoutSignal, id);
    persisted = true;
    ignoredStoredSignal = undefined;
  } catch {
    try {
      ignoredStoredSignal = window.localStorage.getItem(logoutSignal) ?? undefined;
    } catch {
      // O canal permanece disponível quando o armazenamento está bloqueado.
    }
  }
  try {
    channel?.postMessage({ id, persisted });
  } catch {
    /* Canal encerrado. */
  }
}

if (typeof window !== "undefined") {
  try {
    lastLogoutSignal = window.localStorage.getItem(logoutSignal) ?? undefined;
  } catch {
    // O canal entre abas pode estar disponível sem armazenamento.
  }
  try {
    if (typeof window.BroadcastChannel !== "undefined") {
      channel = new window.BroadcastChannel(logoutSignal);
      channel.onmessage = (event) => {
        const data: unknown = event.data;
        if (
          data &&
          typeof data === "object" &&
          "id" in data &&
          "persisted" in data &&
          typeof data.id === "string" &&
          data.id &&
          typeof data.persisted === "boolean"
        )
          receiveLogout(data.id, data.persisted);
      };
    }
  } catch {
    /* storage permanece como alternativa. */
  }
  window.addEventListener("storage", (event) => {
    if (event.key !== logoutSignal || !event.newValue) return;
    receiveLogout(event.newValue);
  });
  window.addEventListener("pageshow", synchronizeLegacyLogout);
  document.addEventListener("visibilitychange", synchronizeLegacyLogout);
}

// A fachada permanece estável mesmo quando o cliente subjacente é substituído.
const authProxy = new Proxy({} as Auth, {
  get(_, prop) {
    if (prop === "onAuthStateChange") {
      return (callback: AuthCallback) => {
        const listener: { callback: AuthCallback; subscription?: Subscription } = { callback };
        const instance = currentClient();
        listeners.add(listener);
        bindListener(listener, instance);
        const subscription = {
          ...listener.subscription!,
          unsubscribe: () => {
            listeners.delete(listener);
            listener.subscription?.unsubscribe();
            listener.subscription = undefined;
          },
        };
        return { data: { subscription } };
      };
    }
    const target = currentClient().auth;
    const value = Reflect.get(target, prop, target);
    return typeof value === "function"
      ? (...args: unknown[]) => {
          const auth = currentClient().auth;
          return Reflect.apply(Reflect.get(auth, prop, auth), auth, args);
        }
      : value;
  },
});

export const supabase = new Proxy({} as Client, {
  get(_, prop) {
    if (prop === "auth") {
      currentClient();
      return authProxy;
    }
    const instance = currentClient();
    return Reflect.get(instance, prop, instance);
  },
});
