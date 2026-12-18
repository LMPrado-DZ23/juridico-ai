// Processes legislative text into embedded chunks in legal_documents.
// Requires an authenticated caller (any signed-in user) to prevent OpenAI cost abuse.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, requireUser, serviceClient } from "../_shared/auth.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireUser(req);
  if (auth.errorResponse) return auth.errorResponse;

  const supabase = serviceClient();
  const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
  if (!openaiApiKey) {
    return new Response(JSON.stringify({ error: "OPENAI_API_KEY not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { action, text, source, document_type, law_name, law_number } = await req.json();

    if (action !== "process_chunk") {
      return new Response(JSON.stringify({ error: "Invalid action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (typeof text !== "string" || text.length === 0 || text.length > 200_000) {
      return new Response(JSON.stringify({ error: "text is required (max 200000 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const articles = text.split(/\n(?=Art\.\s+\d+)/g);
    let count = 0;

    for (const articleText of articles) {
      if (!articleText.trim()) continue;
      const articleMatch = articleText.match(/Art\.\s+(\d+[-A-Z]*)/);
      const articleNumber = articleMatch ? `Art. ${articleMatch[1]}` : null;

      const embeddingResp = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: { "Authorization": `Bearer ${openaiApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ input: articleText.trim(), model: "text-embedding-3-small" }),
      });
      if (!embeddingResp.ok) {
        const err = await embeddingResp.text();
        throw new Error(`OpenAI Embedding failed: ${err}`);
      }
      const embeddingData = await embeddingResp.json();
      if (!embeddingData.data?.[0]) throw new Error("OpenAI returned empty embedding data");
      const embedding = embeddingData.data[0].embedding;

      await supabase.from("legal_documents").insert({
        source,
        document_type,
        law_name,
        law_number,
        article: articleNumber,
        content: articleText.trim(),
        embedding,
        metadata: { processed_at: new Date().toISOString(), triggered_by: auth.user!.id },
      });
      count++;
    }

    return new Response(JSON.stringify({ success: true, articles_processed: count }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
