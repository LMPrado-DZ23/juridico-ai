import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type SofiaSource = {
  type?: unknown;
  source_type?: unknown;
  title?: unknown;
  relevance_score?: unknown;
};

type SofiaEngineResponse = {
  choices?: Array<{ message?: { content?: unknown } }>;
  result?: unknown;
  metadata?: {
    confidence?: unknown;
    sources?: unknown;
  };
};

export function useSofiaAgents() {
  return useQuery({
    queryKey: ["sofia-agents"],
    staleTime: 1000 * 60 * 60, // 1 hour (rarely changes)
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ai_agents")
        .select("*")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useSofiaAnalyses(filters?: {
  agentId?: string;
  clientId?: string;
  processId?: string;
  contractId?: string;
}) {
  return useQuery({
    queryKey: ["sofia-analyses", filters],
    queryFn: async () => {
      let query = supabase.from("ai_analyses").select(`
          *,
          agent:ai_agents(name, code_name),
          sources:ai_sources(*)
        `);

      if (filters?.agentId) query = query.eq("agent_id", filters.agentId);
      if (filters?.clientId) query = query.eq("client_id", filters.clientId);
      if (filters?.processId) query = query.eq("process_id", filters.processId);
      if (filters?.contractId) query = query.eq("contract_id", filters.contractId);

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useGenerateAnalysis() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      agentCodeName,
      title,
      type,
      clientId,
      processId,
      contractId,
      metadata = {},
    }: {
      agentCodeName: string;
      title: string;
      type: "summary" | "opinion" | "draft" | "strategy";
      clientId?: string;
      processId?: string;
      contractId?: string;
      metadata?: Record<string, unknown>;
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", user?.id || "")
        .single();
      const { data: agent } = await supabase
        .from("ai_agents")
        .select("id")
        .eq("code_name", agentCodeName)
        .single();

      if (!profile || !agent) throw new Error("Contexto ou Agente não encontrado.");

      // Chamada real ao motor RAG da Sofia
      const { data: aiResult, error: aiError } = await supabase.functions.invoke(
        "sofia-rag-engine",
        {
          body: {
            action: type,
            agent_code: agentCodeName,
            title,
            client_id: clientId,
            process_id: processId,
            contract_id: contractId,
            query: title,
            company_id: profile.company_id,
            metadata,
          },
        },
      );

      if (aiError) throw aiError;

      const result = aiResult as SofiaEngineResponse | null;
      const content = result?.choices?.[0]?.message?.content ?? result?.result;
      if (typeof content !== "string" || content.trim().length === 0) {
        throw new Error("O motor da Sofia não retornou conteúdo verificável.");
      }

      const confidence = result?.metadata?.confidence;
      const trustScore =
        typeof confidence === "number" && Number.isFinite(confidence) ? confidence : null;

      const { data, error } = await supabase
        .from("ai_analyses")
        .insert({
          company_id: profile.company_id,
          agent_id: agent.id,
          title,
          content,
          analysis_type: type,
          trust_score: trustScore,
          client_id: clientId,
          process_id: processId,
          contract_id: contractId,
          metadata: { ...metadata, raw_response: aiResult },
        })
        .select()
        .single();

      if (error) throw error;

      const sources = Array.isArray(result?.metadata?.sources)
        ? (result.metadata.sources as SofiaSource[])
            .map((source) => ({
              analysis_id: data.id,
              source_type:
                typeof source.type === "string"
                  ? source.type
                  : typeof source.source_type === "string"
                    ? source.source_type
                    : null,
              title: typeof source.title === "string" ? source.title : null,
              relevance_score:
                typeof source.relevance_score === "number" &&
                Number.isFinite(source.relevance_score)
                  ? source.relevance_score
                  : null,
            }))
            .filter(
              (
                source,
              ): source is typeof source & {
                source_type: string;
                title: string;
                relevance_score: number;
              } =>
                source.source_type !== null &&
                source.title !== null &&
                source.relevance_score !== null,
            )
        : [];

      if (sources.length > 0) {
        const { error: sourcesError } = await supabase.from("ai_sources").insert(sources);
        if (sourcesError) throw sourcesError;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sofia-analyses"] });
      toast.success("Análise gerada com sucesso pela Sofia.");
    },
    onError: (err: unknown) => {
      toast.error("Erro ao gerar análise", {
        description: err instanceof Error ? err.message : "Falha desconhecida.",
      });
    },
  });
}
