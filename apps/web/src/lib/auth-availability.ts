export const authServiceAvailable = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY),
);

export const authServiceUnavailableMessage = "Indisponível até homologação da integração.";
