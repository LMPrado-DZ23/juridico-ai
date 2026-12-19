// Legacy bridge deliberately disabled until the tenant-scoped Sign Engine exists.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, requireUser } from "../_shared/auth.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireUser(req);
  if (auth.errorResponse) return auth.errorResponse;

  return new Response(
    JSON.stringify({
      type: "https://dz23.invalid/problems/integration-unavailable",
      title: "Sign Engine indisponível",
      detail:
        "A integração legada foi desativada até existir contrato tenant-scoped com idempotência, MFA, hash e auditoria.",
    }),
    { status: 503, headers: { ...corsHeaders, "Content-Type": "application/problem+json" } },
  );
});
