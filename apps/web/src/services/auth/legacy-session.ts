import { getLegacyTokenUser } from "./legacy-token";
import { clearLegacyAuthMemory, legacySessionSignal } from "@/integrations/supabase/client";

export const LEGACY_SESSION_INVALIDATED = "dz23:legacy-session-invalidated";

export function invalidateLegacySession(deferClear = false) {
  const dispose = clearLegacyAuthMemory(deferClear);
  window.dispatchEvent(new Event(LEGACY_SESSION_INVALIDATED));
  return dispose;
}

export class LegacySessionUnavailableError extends Error {
  constructor() {
    super("Não foi possível confirmar a sessão pela rede.");
  }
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
      getLegacyTokenUser(accessToken),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), 8000);
      }),
    ]);
    if (legacySessionSignal() !== signal || signal.aborted || !isCurrent()) return false;
    if (!result) throw new LegacySessionUnavailableError();
    if (result.error) {
      if (
        result.error.status === 401 ||
        result.error.status === 403 ||
        (result.error.status === 400 &&
          ["bad_jwt", "user_not_found"].includes(result.error.code ?? "")) ||
        result.error.name === "AuthSessionMissingError"
      ) {
        if (isCurrent()) invalidateLegacySession();
        return false;
      }
      throw new LegacySessionUnavailableError();
    }
    if (result.data.user?.id === expectedUserId) return true;
  } catch {
    if (legacySessionSignal() !== signal || signal.aborted || !isCurrent()) return false;
    throw new LegacySessionUnavailableError();
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (isCurrent()) invalidateLegacySession();
  return false;
}
