// ZapSign integration bridge.
// Requires an authenticated caller. Prevents unauthenticated document creation or status probing.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, requireUser } from "../_shared/auth.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireUser(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { action, document_name, signers, external_id } = await req.json();
    const apiKey = Deno.env.get("ZAPSIGN_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "ZAPSIGN_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "create") {
      if (!document_name || !Array.isArray(signers) || signers.length === 0) {
        return new Response(
          JSON.stringify({ error: "document_name and signers[] are required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const response = await fetch("https://api.zapsign.com.br/api/v1/models/create-doc/", {
        method: "POST",
        headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: document_name, signers }),
      });
      const data = await response.json();
      return new Response(
        JSON.stringify({
          external_id: data.token,
          status: "pending",
          preview_url: data.sign_url,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (action === "status") {
      if (!external_id || typeof external_id !== "string") {
        return new Response(JSON.stringify({ error: "external_id is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const response = await fetch(`https://api.zapsign.com.br/api/v1/docs/${encodeURIComponent(external_id)}/`, {
        headers: { "Authorization": `Bearer ${apiKey}` },
      });
      const data = await response.json();
      return new Response(
        JSON.stringify({ external_id, status: data.status === "signed" ? "signed" : "pending" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(JSON.stringify({ error: "Ação inválida" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
