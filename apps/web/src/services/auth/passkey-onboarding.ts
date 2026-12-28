import type { Session } from "@supabase/supabase-js";
import { listPasskeys, passkeysEnabled, supportsPasskeys } from "@/services/auth/passkeys";
import { withSessionTimeout } from "@/services/auth/session-timeout";

export async function shouldOfferPasskeyOnboarding(session: Session): Promise<boolean> {
  if (!passkeysEnabled || !supportsPasskeys() || !session.user.email_confirmed_at) return false;
  try {
    return (await withSessionTimeout(listPasskeys())).length === 0;
  } catch {
    // A indisponibilidade de passkeys não impede o acesso por senha e MFA.
    return false;
  }
}
