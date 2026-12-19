import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export interface LegalResource {
  id: string;
  title: string;
  content: string;
  source_link?: string;
  document_date?: string;
  tribunal?: string;
  legal_basis?: string;
  relevance: number;
}

export const legalResearchService = {
  async search(query: string, filters: Record<string, Json> = {}) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Não autenticado");

    const { data: profile } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", user.id)
      .single();
    if (!profile) throw new Error("Perfil não encontrado");

    // Log da pesquisa
    await supabase.from("legal_research_logs").insert({
      user_id: user.id,
      company_id: profile.company_id,
      query,
      filters,
      relevance_score: 0.95,
    });

    // Chamar a Sofia com RAG para busca semântica
    const { data, error } = await supabase.functions.invoke("sofia-rag-engine", {
      body: {
        action: "legal_research",
        query,
        company_id: profile.company_id,
      },
    });

    if (error) throw error;

    // Fallback: se RAG retornar vazio, buscar por texto simples SEM filtro de company_id
    if (!data?.choices?.[0]?.message?.content) {
      const { data: fallback } = await supabase
        .from("jurisprudence_documents")
        .select("*")
        .or(`summary.ilike.%${query}%,content.ilike.%${query}%,number.ilike.%${query}%`)
        .limit(10);

      return (fallback || []).map((r) => ({
        id: r.id,
        title: `${r.number || "N/A"} - ${r.tribunal}`,
        content: r.summary || r.content || "",
        source_link: r.source_link ?? undefined,
        document_date: r.document_date,
        tribunal: r.tribunal,
        legal_basis: r.legal_basis ?? undefined,
        relevance: 0.75,
      }));
    }

    // Retornar a análise da Sofia como resultado principal
    return [
      {
        id: "sofia-analysis",
        title: "Análise Sofia — " + query.substring(0, 60),
        content: data.choices[0].message.content,
        tribunal: "Sofia IA",
        relevance: 0.99,
      },
    ];
  },
};
