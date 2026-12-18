// Shared auth helper for edge functions.
// Verifies the caller's JWT and returns an authenticated Supabase client + user.
// Use before any privileged operation to prevent unauthenticated abuse.

import { createClient, SupabaseClient, User } from "https://esm.sh/@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, lg-client-info, content-type",
};

export interface AuthResult {
  user: User | null;
  supabase: SupabaseClient | null;
  errorResponse: Response | null;
}

/**
 * Validate the caller's bearer token. Returns:
 *   - { user, supabase }   → authenticated
 *   - { errorResponse }    → 401 Response ready to return
 */
export async function requireUser(req: Request): Promise<AuthResult> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return {
      user: null,
      supabase: null,
      errorResponse: new Response(
        JSON.stringify({ error: "Unauthorized: missing Authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      ),
    };
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authHeader } } },
  );

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return {
      user: null,
      supabase: null,
      errorResponse: new Response(
        JSON.stringify({ error: "Unauthorized: invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      ),
    };
  }

  return { user: data.user, supabase, errorResponse: null };
}

/** Returns the caller's company_id or null. */
export async function getUserCompanyId(
  supabase: SupabaseClient,
  userId: string,
): Promise<string | null> {
  const { data } = await supabase.from("users").select("company_id").eq("id", userId).maybeSingle();
  return (data?.company_id as string | null) ?? null;
}

/** Returns true if the caller has one of the admin roles for their company. */
export async function isCompanyAdmin(
  supabase: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("users")
    .select("roles(name)")
    .eq("id", userId)
    .maybeSingle();
  const roleName = (data as any)?.roles?.name as string | undefined;
  if (!roleName) return false;
  return ["Super Admin", "SUPER_ADMIN", "Administrador", "ADMINISTRADOR"].includes(roleName);
}

/** Service-role client — bypasses RLS. Use only after authorization succeeded. */
export function serviceClient(): SupabaseClient {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
}
