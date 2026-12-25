import { createClient } from "@supabase/supabase-js";
import { isAuthConfigured } from "@/lib/auth-availability";

type RecoveryClient = Pick<ReturnType<typeof createClient>, "auth">;
let active: RecoveryClient | undefined;
let attempt: Promise<boolean> | undefined;
let generation = 0;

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
  if (!hasReturn) return attempt ?? Promise.resolve(false);
  const ticket = ++generation;
  active = undefined;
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
      if (ticket !== generation) return false;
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
  if (!client) return false;
  try {
    const { error } = await client.auth.updateUser({ password });
    if (error) return false;
    generation++;
    active = undefined;
    attempt = undefined;
    // A revogação é limitada à sessão isolada de recuperação.
    void client.auth.signOut({ scope: "local" }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export function discardPasswordRecovery() {
  generation++;
  active = undefined;
  attempt = undefined;
}
