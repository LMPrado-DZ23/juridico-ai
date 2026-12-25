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
  window.addEventListener(invalidatedEvent, discardPasswordRecovery);
  attempt = (async () => {
    if (type !== "recovery" || (!tokenHash && !(accessToken && refreshToken))) return false;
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
      if (result.error || !result.data.session || !result.data.user) return false;
      // Confirma a identidade no provedor antes de liberar a troca.
      const verified = await client.auth.getUser(result.data.session.access_token);
      if (verified.error || verified.data.user?.id !== result.data.user.id) return false;
      if (ticket !== generation || Date.now() >= expiresAt) return false;
      active = client;
      return true;
    } catch {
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
    if (ticket === generation && active === client) discardPasswordRecovery();
    void client.auth.signOut({ scope: "local" }).catch(() => {});
    return true;
  } catch {
    return false;
  } finally {
    updating.delete(client);
  }
}

export function discardPasswordRecovery() {
  generation++;
  active = undefined;
  attempt = undefined;
  expiresAt = 0;
  if (expiryTimer !== undefined) clearTimeout(expiryTimer);
  expiryTimer = undefined;
  if (typeof window !== "undefined")
    window.removeEventListener(invalidatedEvent, discardPasswordRecovery);
}
