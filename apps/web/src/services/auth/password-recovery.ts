import { createClient } from "@supabase/supabase-js";
import { isAuthConfigured } from "@/lib/auth-availability";

type RecoveryClient = Pick<ReturnType<typeof createClient>, "auth">;
let active: RecoveryClient | undefined;
let attempt: Promise<boolean> | undefined;
let generation = 0;
export const PASSWORD_RECOVERY_TTL_MS = 5 * 60 * 1000;
let expiresAt = 0;
let expiryTimer: ReturnType<typeof setTimeout> | undefined;
const updating = new WeakSet<RecoveryClient>();
const listeners = new Set<() => void>();
export const getPasswordRecoveryGeneration = () => generation;
export function subscribePasswordRecovery(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const notify = () => {
  for (const listener of [...listeners]) listener();
};
const invalidatedEvent = "dz23:legacy-session-invalidated";

// Cliente isolado, sem armazenamento persistente e sem alterar a sessão da aplicação.
export function beginPasswordRecovery(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  const url = new URL(window.location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") ?? fragment.get("type");
  const accessToken = fragment.get("access_token");
  const refreshToken = fragment.get("refresh_token");
  const hasReturn = Boolean(url.search || url.hash);
  if (hasReturn) window.history.replaceState(window.history.state, "", url.pathname);
  if (!isAuthConfigured) return Promise.resolve(false);
  if (!hasReturn) {
    if (expiresAt && Date.now() >= expiresAt) discardPasswordRecovery();
    return attempt ?? Promise.resolve(false);
  }
  discardPasswordRecovery();
  const ticket = ++generation;
  expiresAt = Date.now() + PASSWORD_RECOVERY_TTL_MS;
  expiryTimer = setTimeout(() => {
    if (ticket === generation) discardPasswordRecovery();
  }, PASSWORD_RECOVERY_TTL_MS);
  window.addEventListener(invalidatedEvent, onInvalidated);
  attempt = (async () => {
    if (type !== "recovery" || (!tokenHash && !(accessToken && refreshToken))) {
      if (ticket === generation) discardPasswordRecovery(ticket);
      return false;
    }
    try {
      const client = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY,
        { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
      );
      const result = tokenHash
        ? await client.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
        : await client.auth.setSession({
            access_token: accessToken!,
            refresh_token: refreshToken!,
          });
      if (result.error || !result.data.session || !result.data.user) {
        if (ticket === generation) discardPasswordRecovery(ticket);
        return false;
      }
      // Confirma a identidade no provedor antes de liberar a troca.
      const verified = await client.auth.getUser(result.data.session.access_token);
      if (verified.error || verified.data.user?.id !== result.data.user.id) {
        if (ticket === generation) discardPasswordRecovery(ticket);
        return false;
      }
      if (ticket !== generation || Date.now() >= expiresAt) return false;
      active = client;
      return true;
    } catch {
      if (ticket === generation) discardPasswordRecovery(ticket);
      return false;
    }
  })();
  return attempt;
}

export async function updateRecoveredPassword(password: string): Promise<boolean> {
  const client = active;
  const ticket = generation;
  if (!client || Date.now() >= expiresAt || updating.has(client)) {
    if (client && Date.now() >= expiresAt) discardPasswordRecovery();
    return false;
  }
  updating.add(client);
  try {
    const { error } = await client.auth.updateUser({ password });
    if (error) return false;
    // Uma recuperação mais recente pertence a outra geração e deve permanecer intacta.
    const current = ticket === generation && active === client && Date.now() < expiresAt;
    if (ticket === generation && active === client) discardPasswordRecovery(ticket);
    void client.auth.signOut({ scope: "local" }).catch(() => {});
    return current;
  } catch {
    return false;
  } finally {
    updating.delete(client);
  }
}

export function discardPasswordRecovery(expectedGeneration?: number) {
  if (expectedGeneration !== undefined && expectedGeneration !== generation) return;
  generation++;
  active = undefined;
  attempt = undefined;
  expiresAt = 0;
  if (expiryTimer !== undefined) clearTimeout(expiryTimer);
  expiryTimer = undefined;
  if (typeof window !== "undefined") window.removeEventListener(invalidatedEvent, onInvalidated);
  notify();
}

function onInvalidated() {
  discardPasswordRecovery();
}
