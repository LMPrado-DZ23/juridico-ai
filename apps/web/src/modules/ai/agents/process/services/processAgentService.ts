import { supabase } from "@/integrations/supabase/client";

export const processAgentService = {
  async getProcessDetails(processId: string) {
    const { data, error } = await supabase
      .from("processes")
      .select(
        `
        *,
        client:clients (*),
        process_parties (*),
        process_events (*),
        documents (*)
      `,
      )
      .eq("id", processId)
      .single();

    if (error) throw error;
    return data;
  },

  async generateProcessSummary(processId: string) {
    const process = await this.getProcessDetails(processId);
    const companyId = process.company_id;

    // Call RAG Edge Function for deeper analysis
    const { data, error } = await supabase.functions.invoke("sofia-rag-engine", {
      body: {
        action: "process_analysis",
        query:
          "Realize uma análise completa deste processo, incluindo resumo executivo, cronologia, riscos e próximos passos.",
        process_id: processId,
        company_id: companyId,
      },
    });

    if (error) throw error;

    const aiResponse = data.choices[0].message.content;

    // Extracting structure from AI response (assuming Sofia follows instructions)
    return {
      title: `Análise Estratégica Sofia - ${process.process_number || "N/A"}`,
      full_analysis: aiResponse,
      status: process.status,
      risk_analysis: aiResponse.includes("RISCO: ALTO")
        ? "Alto"
        : aiResponse.includes("RISCO: MÉDIO")
          ? "Médio"
          : "Baixo",
      recommendations: this.extractBulletPoints(aiResponse, "RECOMENDAÇÕES") || [
        "Verificar prazos no DJE",
        "Validar documentos anexados",
      ],
      next_steps: this.extractBulletPoints(aiResponse, "PRÓXIMOS PASSOS") || [
        "Monitorar movimentações",
      ],
    };
  },

  extractBulletPoints(text: string, sectionTitle: string): string[] | null {
    const regex = new RegExp(`${sectionTitle}:[\\s\\S]*?(?=\\n\\n|[A-Z]{2,}:|$)`, "i");
    const section = text.match(regex);
    if (!section) return null;
    return section[0]
      .split("\n")
      .filter((line) => line.trim().startsWith("-") || line.trim().startsWith("*"))
      .map((line) => line.replace(/^[-*]\s*/, "").trim());
  },

  async auditAgentAction(action: string, entityId: string, userId: string, companyId: string) {
    await supabase.from("audit_logs").insert({
      user_id: userId,
      company_id: companyId,
      action: `sofia_agent_process_${action}`,
      entity_name: "process",
      entity_id: entityId,
      new_data: { agent: "sofia_processual_enterprise", timestamp: new Date().toISOString() },
    });
  },
};
