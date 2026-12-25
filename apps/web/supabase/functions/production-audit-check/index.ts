// Audit / diagnostics for knowledge documents.
// Requires an authenticated caller; verifies the requested document belongs to the caller's company.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, getUserCompanyId, requireUser, serviceClient } from "../_shared/auth.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireUser(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { document_id } = await req.json();
    if (!document_id || typeof document_id !== "string") {
      return new Response(JSON.stringify({ error: "document_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const companyId = await getUserCompanyId(auth.supabase!, auth.user!.id);
    if (!companyId) {
      return new Response(JSON.stringify({ error: "User has no company association" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = serviceClient();
    const { data: doc } = await admin
      .from("knowledge_documents")
      .select("id, title, file_type, company_id")
      .eq("id", document_id)
      .maybeSingle();

    if (!doc) {
      return new Response(JSON.stringify({ error: "Documento não encontrado" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if ((doc as any).company_id && (doc as any).company_id !== companyId) {
      return new Response(JSON.stringify({ error: "Forbidden: cross-tenant access" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        mode: "production_commercial",
        document: { id: doc.id, title: doc.title },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
