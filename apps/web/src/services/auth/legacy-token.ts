import { createClient } from "@supabase/supabase-js";

// O SDK pode remover a sessão ao receber session_not_found, mesmo com JWT explícito.
// Cada consulta usa um cliente descartável, sem acesso ao armazenamento principal.
export function getLegacyTokenUser(accessToken: string) {
  const verifier = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
  );
  return verifier.auth.getUser(accessToken);
}
