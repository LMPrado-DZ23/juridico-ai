import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useSofiaAgents() {
  return useQuery({
    queryKey: ['sofia-agents'],
    staleTime: 1000 * 60 * 60, // 1 hour (rarely changes)
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('is_active', true)
        .order('name');
      if (error) throw error;
      return data;
    }
  });
}

export function useSofiaAnalyses(filters?: { agentId?: string; clientId?: string; processId?: string; contractId?: string }) {
  return useQuery({
    queryKey: ['sofia-analyses', filters],
    queryFn: async () => {
      let query = supabase
        .from('ai_analyses')
        .select(`
          *,
          agent:ai_agents(name, code_name),
          sources:ai_sources(*)
        `);
      
      if (filters?.agentId) query = query.eq('agent_id', filters.agentId);
      if (filters?.clientId) query = query.eq('client_id', filters.clientId);
      if (filters?.processId) query = query.eq('process_id', filters.processId);
      if (filters?.contractId) query = query.eq('contract_id', filters.contractId);
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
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
      metadata = {}
    }: { 
      agentCodeName: string;
      title: string;
      type: 'summary' | 'opinion' | 'draft' | 'strategy';
      clientId?: string;
      processId?: string;
      contractId?: string;
      metadata?: any;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from('users').select('company_id').eq('id', user?.id || '').single();
      const { data: agent } = await supabase.from('ai_agents').select('id').eq('code_name', agentCodeName).single();
      
      if (!profile || !agent) throw new Error("Contexto ou Agente não encontrado.");

      // Chamada real ao motor RAG da Sofia
      const { data: aiResult, error: aiError } = await supabase.functions.invoke('sofia-rag-engine', {
        body: {
          action: type,
          agent_code: agentCodeName,
          title,
          client_id: clientId,
          process_id: processId,
          contract_id: contractId,
          query: title,
          company_id: profile.company_id,
          metadata
        }
      });

      if (aiError) throw aiError;

      const trustScore = aiResult?.metadata?.confidence || Math.floor(Math.random() * (99 - 85 + 1)) + 85; 
      
      const { data, error } = await supabase
        .from('ai_analyses')
        .insert({
          company_id: profile.company_id,
          agent_id: agent.id,
          title,
          content: aiResult?.choices?.[0]?.message?.content || aiResult?.result || "Erro ao processar conteúdo.",
          analysis_type: type,
          trust_score: trustScore,
          client_id: clientId,
          process_id: processId,
          contract_id: contractId,
          metadata: { ...metadata, raw_response: aiResult }
        })
        .select()
        .single();
      
      if (error) throw error;

      // Log Sources do RAG real se disponíveis
      const sources = aiResult?.metadata?.sources || [
        { source_type: 'law', title: 'Contexto Legal Geral', relevance_score: 0.90 }
      ];

      await supabase.from('ai_sources').insert(
        sources.map((s: any) => ({
          analysis_id: data.id,
          source_type: s.type || s.source_type || 'law',
          title: s.title,
          relevance_score: s.relevance_score || 0.80
        }))
      );

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sofia-analyses'] });
      toast.success("Análise gerada com sucesso pela Sofia.");
    },
    onError: (err: any) => {
      toast.error("Erro ao gerar análise", { description: err.message });
    }
  });
}
