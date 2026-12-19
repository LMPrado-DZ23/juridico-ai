import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // SECURITY: require authenticated caller and verify document ownership.
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    if (!token)
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData?.user)
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    const { data: callerProfile } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", userData.user.id)
      .single();
    const callerCompanyId = callerProfile?.company_id;
    if (!callerCompanyId)
      return new Response(JSON.stringify({ error: "No company" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const { document_id } = await req.json();

    // 1. Buscar o documento
    const { data: doc, error: docError } = await supabase
      .from("knowledge_documents")
      .select("*")
      .eq("id", document_id)
      .single();

    if (docError || !doc) throw new Error("Documento não encontrado");
    if (doc.company_id !== callerCompanyId)
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    // 2. Atualizar status para 'processing'
    await supabase
      .from("knowledge_documents")
      .update({ status: "processing" })
      .eq("id", document_id);

    // 3. Baixar arquivo do Storage
    const { data: fileData, error: fileError } = await supabase.storage
      .from("documents")
      .download(doc.file_path);

    if (fileError) throw new Error("Erro ao baixar arquivo: " + fileError.message);

    // 4. Extrair texto (para PDFs e textos planos)
    let textContent = "";
    const fileType = doc.file_type || "";

    if (fileType.includes("text") || fileType.includes("json")) {
      textContent = await fileData.text();
    } else {
      // Para PDF/DOCX: usar o título e descrição como fallback até ter parser dedicado
      textContent = `${doc.title}\n${doc.description || ""}\nCategoria: ${doc.category}\nTags: ${(doc.tags || []).join(", ")}`;
    }

    if (!textContent.trim()) throw new Error("Não foi possível extrair texto do documento");

    // 5. Dividir em chunks de ~800 tokens (~3200 chars)
    const chunkSize = 3200;
    const chunks: string[] = [];
    for (let i = 0; i < textContent.length; i += chunkSize) {
      const chunk = textContent.slice(i, i + chunkSize).trim();
      if (chunk.length > 50) chunks.push(chunk);
    }

    // 6. Gerar embeddings para cada chunk via OpenAI
    const embeddingResults = [];
    for (const chunk of chunks) {
      const embResponse = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: chunk, model: "text-embedding-3-small" }),
      });

      const embData = await embResponse.json();
      if (embData.data?.[0]?.embedding) {
        embeddingResults.push({ chunk, embedding: embData.data[0].embedding });
      }
    }

    // 7. Salvar na tabela knowledge_embeddings
    if (embeddingResults.length > 0) {
      await supabase.from("knowledge_embeddings").insert(
        embeddingResults.map((r, idx) => ({
          document_id: document_id,
          company_id: doc.company_id,
          chunk_index: idx,
          content: r.chunk,
          embedding: r.embedding,
        })),
      );
    }

    // 8. Também salvar na ai_memories para que a Sofia use como memória do escritório
    await supabase.from("ai_memories").insert({
      company_id: doc.company_id,
      category: "approved_draft",
      scope: "company",
      content: textContent.substring(0, 2000),
      embedding: embeddingResults[0]?.embedding || null,
      metadata: { document_id, title: doc.title, category: doc.category, tags: doc.tags },
    });

    // 9. Atualizar status para 'indexed'
    await supabase
      .from("knowledge_documents")
      .update({
        status: "indexed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", document_id);

    return new Response(
      JSON.stringify({ success: true, chunks_indexed: embeddingResults.length }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    console.error("process-knowledge-document error:", error);

    // Marcar como erro no banco
    try {
      const { document_id } = await req.clone().json();
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      );
      await supabase.from("knowledge_documents").update({ status: "error" }).eq("id", document_id);
    } catch {}

    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
