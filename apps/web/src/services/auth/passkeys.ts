import { supabase } from "@/integrations/supabase/client";
import { isAuthConfigured } from "@/lib/auth-availability";

// A opção controla somente a interface. O Supabase valida RP, origem e credenciais.
export const passkeysEnabled = isAuthConfigured && import.meta.env.VITE_PASSKEYS_ENABLED === "true";

export function supportsPasskeys() {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof window.PublicKeyCredential !== "undefined" &&
    !!navigator.credentials
  );
}

export type Passkey = {
  id: string;
  friendly_name?: string | null;
  created_at: string;
  last_used_at?: string | null;
};

export async function listPasskeys(): Promise<Passkey[]> {
  const { data, error } = await supabase.auth.passkey.list();
  if (error) throw new Error("Não foi possível consultar as passkeys.");
  return data ?? [];
}

// Retorna false apenas quando a credencial foi criada, mas o nome não foi salvo.
export async function registerPasskey(name?: string): Promise<boolean> {
  const { data, error } = await supabase.auth.registerPasskey();
  if (error || !data) throw new Error("Não foi possível cadastrar a passkey.");
  if (!name?.trim()) return true;
  try {
    const result = await supabase.auth.passkey.update({ passkeyId: data.id, friendlyName: name });
    return !result.error;
  } catch {
    return false;
  }
}

export async function removePasskey(id: string): Promise<void> {
  // A interface não consegue comprovar outro método primário nem garantir atomicidade.
  // Conservadoramente, preserva a última passkey observada no provedor.
  const keys = await listPasskeys();
  if (keys.length <= 1 || !keys.some((key) => key.id === id)) {
    throw new Error("A última passkey não pode ser removida por esta interface.");
  }
  const { error } = await supabase.auth.passkey.delete({ passkeyId: id });
  if (error) throw new Error("Não foi possível remover a passkey.");
}

export async function signInWithPasskey() {
  const { data, error } = await supabase.auth.signInWithPasskey();
  if (error || !data.session) throw new Error("Não foi possível entrar com a passkey.");
  return data.session;
}

export async function requiredTotpFactor(): Promise<string | null> {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || !data) throw new Error("Não foi possível verificar a segurança da sessão.");
  if (data.nextLevel !== "aal2" || data.currentLevel === "aal2") return null;
  const factors = await supabase.auth.mfa.listFactors();
  if (factors.error) throw new Error("Não foi possível consultar os fatores de autenticação.");
  const factor = factors.data.totp.find((item) => item.status === "verified");
  if (!factor)
    throw new Error("Não foi possível localizar o fator TOTP. Use a recuperação da conta.");
  return factor.id;
}

export async function verifyTotp(factorId: string, code: string) {
  if (!/^\d{6}$/.test(code)) throw new Error("Informe os seis dígitos do autenticador.");
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) throw new Error("Código inválido ou expirado. Tente novamente.");
  const { data, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assuranceError || data?.currentLevel !== "aal2") {
    throw new Error("Não foi possível confirmar a autenticação em dois fatores.");
  }
}

export async function verifiedTotpFactor(): Promise<string> {
  const { data, error } = await supabase.auth.mfa.listFactors();
  const factor = data?.totp.find((item) => item.status === "verified");
  if (error || !factor) throw new Error("Configure um autenticador antes de remover uma passkey.");
  return factor.id;
}
