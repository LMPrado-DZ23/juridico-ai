import {
  clearLegacyAuthMemory,
  legacySessionSignal,
  supabase,
} from "@/integrations/supabase/client";

export const LEGACY_SESSION_INVALIDATED = "dz23:legacy-session-invalidated";

export function invalidateLegacySession(deferClear = false) {
  const dispose = clearLegacyAuthMemory(deferClear);
  window.dispatchEvent(new Event(LEGACY_SESSION_INVALIDATED));
  return dispose;
}

// getSession lê a memória local. getUser confirma a identidade no servidor.
export async function verifyLegacySession(
  expectedUserId: string,
  isCurrent: () => boolean,
  accessToken: string,
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const signal = legacySessionSignal();
  try {
    if (!accessToken || signal.aborted || !isCurrent()) return false;
    const result = await Promise.race([
      supabase.auth.getUser(accessToken),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), 8000);
      }),
    ]);
    if (legacySessionSignal() !== signal || signal.aborted || !isCurrent()) return false;
    if (result && !result.error && result.data.user?.id === expectedUserId) return true;
  } catch {
    // Falha de rede também impede a liberação de uma sessão não confirmada.
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (isCurrent()) invalidateLegacySession();
  return false;
}
