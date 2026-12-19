import { supabase } from "@/integrations/supabase/client";

export interface ContractAnalysis {
  id: string;
  contract_id: string;
  summary: string;
  risk_score: number;
  risk_level: "baixo" | "médio" | "alto" | "crítico";
  critical_clauses: Array<{ clause: string; description: string; risk: string }>;
  financial_analysis: { penalties: string; rescission: string };
  legal_analysis: { jurisdiction: string; lgpd: string; liability: string };
  created_at: string;
}

export const contractAgentService = {
  async getContractDetails(contractId: string) {
    const { data, error } = await supabase
      .from("contracts")
      .select(
        `
        *,
        clients (*),
        documents (*)
      `,
      )
      .eq("id", contractId)
      .single();

    if (error) throw error;
    return data;
  },

  async analyzeContract(contractId: string): Promise<ContractAnalysis> {
    const { data: analysis, error } = await supabase.functions.invoke("sofia-rag-engine", {
      body: {
        action: "contract_analysis",
        contract_id: contractId,
        query:
          "Realize uma análise detalhada deste contrato, identificando riscos, cláusulas críticas, obrigações financeiras e conformidade legal (LGPD, jurisdição, responsabilidade).",
      },
    });

    if (error) throw error;

    // O retorno da Edge Function deve ser mapeado para ContractAnalysis
    // Se a função retornar texto puro no result.choices[0].message.content,
    // precisaremos extrair o JSON ou adaptar o parser.
    // Por enquanto, assumimos a integração direta com o motor RAG.

    return analysis as ContractAnalysis;
  },

  async auditAgentAction(action: string, entityId: string, userId: string, companyId: string) {
    await supabase.from("audit_logs").insert({
      user_id: userId,
      company_id: companyId,
      action: `sofia_agent_contract_${action}`,
      entity_name: "contract",
      entity_id: entityId,
      new_data: { agent: "sofia_contratual", timestamp: new Date().toISOString() },
    });
  },
};
