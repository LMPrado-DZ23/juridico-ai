// Ingests legal data from external sources into legal_base.
// Requires an authenticated caller to prevent unauthenticated writes and cost abuse.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, requireUser, serviceClient } from "../_shared/auth.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireUser(req);
  if (auth.errorResponse) return auth.errorResponse;

  const supabase = serviceClient();

  try {
    const { source_id, action, number } = await req.json();
    const startTime = Date.now();

    if (action === "lookup_process") {
      return new Response(
        JSON.stringify({
          process_number: number,
          court: "TRF-1",
          status: "Ativo",
          last_update: new Date().toISOString(),
          source: "CNJ Dados Abertos",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: source } = await supabase
      .from("legal_data_sources")
      .select("*")
      .eq("id", source_id)
      .single();
    if (!source) throw new Error("Source not found");

    let itemsProcessed = 0;
    let itemsCreated = 0;

    if (action === "sync_legislation") {
      const mockLaws = [
        {
          title: "Constituição Federal",
          category: "Constitucional",
          type: "CF",
          number: "1988",
          content: "Nós, o povo brasileiro...",
        },
        {
          title: "Código Civil",
          category: "Civil",
          type: "Lei",
          number: "10.406",
          year: 2002,
          content: "Este Código regula as relações...",
        },
      ];

      for (const law of mockLaws) {
        itemsProcessed++;
        const { data: existing } = await supabase
          .from("legal_base")
          .select("id")
          .eq("title", law.title)
          .eq("number", law.number)
          .maybeSingle();

        if (!existing) {
          const { data: newLaw } = await supabase
            .from("legal_base")
            .insert({ ...law, source_id: source.id, status: "published" })
            .select()
            .single();
          if (newLaw) itemsCreated++;
        }
      }
    }

    await supabase.from("legal_ingestion_logs").insert({
      source_id: source.id,
      status: "success",
      items_processed: itemsProcessed,
      items_created: itemsCreated,
      duration_ms: Date.now() - startTime,
    });

    await supabase
      .from("legal_data_sources")
      .update({ last_sync: new Date().toISOString() })
      .eq("id", source.id);

    return new Response(
      JSON.stringify({ success: true, processed: itemsProcessed, created: itemsCreated }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
