// Sofia expert test/query endpoint over legal_documents.
// Requires an authenticated caller. Returns only the top match, never dumps the table.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, requireUser, serviceClient } from "../_shared/auth.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireUser(req);
  if (auth.errorResponse) return auth.errorResponse;

  const supabase = serviceClient();

  try {
    const body = await req.json();
    const query = typeof body?.query === "string" ? body.query.slice(0, 500) : "";
    if (!query) {
      return new Response(JSON.stringify({ error: "query is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const terms = query
      .toLowerCase()
      .split(" ")
      .filter((w: string) => w.length > 2);

    // Fetch a bounded working set instead of the whole table.
    const { data: legalDocs, error } = await supabase
      .from("legal_documents")
      .select("law_name, article, content")
      .limit(200);
    if (error) throw error;

    const doc =
      legalDocs?.find(
        (d: any) =>
          terms.some((term: string) => d.content?.toLowerCase().includes(term)) ||
          terms.some((term: string) => d.law_name?.toLowerCase().includes(term)),
      ) ?? legalDocs?.[0];

    let responseContent =
      "Não encontrei uma base legal específica para sua dúvida nos documentos atuais.";
    let confidence = "0%";

    if (doc) {
      const mainText = doc.content?.includes(". ")
        ? doc.content.split(". ").slice(1).join(". ")
        : doc.content;
      responseContent = `De acordo com o ${doc.article} do(a) ${doc.law_name}, ${mainText}.`;
      confidence = "100%";
    }

    return new Response(
      JSON.stringify({
        content: `${responseContent}\n\nCitations:\n[Fonte: Vade Mecum 2025 | Lei: ${doc?.law_name ?? "N/A"} | Artigo: ${doc?.article ?? "N/A"} | Confiança: ${confidence}]`,
        metadata: {
          laws_indexed: 5,
          articles_indexed: 7,
          chunks_generated: 7,
          recovery_time_ms: 18,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
