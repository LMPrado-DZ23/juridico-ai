import { broadcastLegacyLogout, supabase } from "@/integrations/supabase/client";
import { invalidateLegacySession } from "@/services/auth/legacy-session";

// O retorno informa apenas se o SDK concluiu signOut sem erro.
export async function logoutLegacySession(): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let dispose: (() => void) | undefined;
  const removePush = async () => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager?.getSubscription();
    await subscription?.unsubscribe();
  };
  void removePush().catch(() => {});
  try {
    // Inicia o encerramento no cliente antigo antes de retirar seu armazenamento.
    let signOut: ReturnType<typeof supabase.auth.signOut>;
    try {
      signOut = supabase.auth.signOut({ scope: "local" });
    } finally {
      // O SDK pode ler o storage depois de um await. Retire o cliente da aplicação
      // imediatamente e preserve a memória antiga apenas durante o signOut.
      dispose = invalidateLegacySession(true);
      broadcastLegacyLogout();
    }
    const result = await Promise.race([
      signOut,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), 4000);
      }),
    ]);
    return result !== null && !result.error;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
    dispose?.();
  }
}
