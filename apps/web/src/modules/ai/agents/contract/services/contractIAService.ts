import { supabase } from "@/integrations/supabase/client";
import { LegalClause, ContractInterview } from "../types/contract-ia";
import { coreService } from "@/modules/core/services/coreService";
import { IntegrationDisabledError } from "@/components/feedback/IntegrationDisabledBanner";
import type { Database, Json } from "@/integrations/supabase/types";

type ClauseSelectionWithClause =
  Database["public"]["Tables"]["core_clause_selection_rules"]["Row"] & {
    clause: Database["public"]["Tables"]["core_legal_library"]["Row"] | null;
  };

export const contractIAService = {
  // Motor de Seleção Determinístico
  async getDeterministicClauses(blueprintId: string, riskProfile: string, companyId: string) {
    const { data, error } = await supabase
      .from("core_clause_selection_rules")
      .select(
        `
        *,
        clause:core_legal_library(*)
      `,
      )
      .eq("blueprint_id", blueprintId)
      .eq("risk_profile", riskProfile)
      .eq("company_id", companyId)
      .eq("is_active", true)
      .order("priority", { ascending: true });

    if (error) throw error;
    return (data ?? []) as ClauseSelectionWithClause[];
  },

  // Busca de Cláusulas (Biblioteca)
  async getRelevantClauses(category: string, companyId: string) {
    const { data, error } = await supabase
      .from("core_legal_library")
      .select("*")
      .eq("category", category)
      .eq("company_id", companyId)
      .eq("approval_status", "producao");

    if (error) throw error;
    return data as LegalClause[];
  },

  // Gerenciamento de Entrevistas
  async createInterview(blueprintId: string, companyId: string, userId: string) {
    const { data: version, error: vError } = await supabase
      .from("core_contract_blueprint_versions")
      .select("id")
      .eq("blueprint_id", blueprintId)
      .eq("is_published", true)
      .order("version", { ascending: false })
      .limit(1)
      .single();

    if (vError) throw new Error("Não há versão publicada para este modelo.");

    const { data, error } = await supabase
      .from("core_contract_interviews")
      .insert({
        blueprint_id: blueprintId,
        blueprint_version_id: version.id,
        company_id: companyId,
        user_id: userId,
        status: "in_progress",
      })
      .select()
      .single();

    if (error) throw error;
    return data as ContractInterview;
  },

  async updateInterviewData(interviewId: string, collectedData: Json) {
    const { data, error } = await supabase
      .from("core_contract_interviews")
      .update({
        collected_data: collectedData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", interviewId)
      .select()
      .single();

    if (error) throw error;
    return data as ContractInterview;
  },

  // Busca de Blueprints
  async listBlueprints(companyId: string) {
    const { data, error } = await supabase
      .from("core_contract_blueprints")
      .select("*, versions:core_contract_blueprint_versions(*)")
      .eq("company_id", companyId)
      .eq("is_active", true);

    if (error) throw error;
    return data;
  },

  // GERAÇÃO DE MINUTA V1 (ENGENHARIA JURÍDICA)
  async generateDraftV1(interviewId: string, riskProfile: string) {
    // 1. Obter dados da entrevista
    const { data: interview, error: iError } = await supabase
      .from("core_contract_interviews")
      .select("*, blueprint:core_contract_blueprints(*)")
      .eq("id", interviewId)
      .single();

    if (iError || !interview) throw new Error("Entrevista não encontrada.");

    // 2. Selecionar Cláusulas Determinísticas (AIA DZ23)
    const rules = await this.getDeterministicClauses(
      interview.blueprint_id,
      riskProfile.toLowerCase(),
      interview.company_id,
    );

    if (!rules || rules.length === 0)
      throw new Error("Nenhuma regra de seleção encontrada para este perfil.");

    // 3. Montar Minuta HTML utilizando APENAS cláusulas homologadas
    let draftHtml = `
      <div style="font-family: 'Times New Roman', serif; line-height: 1.6; padding: 50px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="margin: 0; text-transform: uppercase;">${interview.blueprint.name}</h2>
          <p style="font-size: 12px; color: #666;">Documento gerado eletronicamente por Sofia IA - Core DZ23</p>
        </div>
    `;

    const variables: Record<string, Json | undefined> =
      interview.collected_data &&
      typeof interview.collected_data === "object" &&
      !Array.isArray(interview.collected_data)
        ? interview.collected_data
        : {};

    rules.forEach((rule) => {
      if (!rule.clause) return;
      let clauseContent = rule.clause.content;

      // Preenchimento de variáveis
      Object.entries(variables).forEach(([key, val]) => {
        clauseContent = clauseContent.replace(
          new RegExp(`{{${key}}}`, "g"),
          `<strong>${String(val)}</strong>`,
        );
      });

      draftHtml += `
        <div style="margin-bottom: 20px;">
          <h4 style="margin-bottom: 5px;">${rule.clause.title}</h4>
          <div style="text-align: justify;">${clauseContent}</div>
          <p style="font-size: 8px; color: #999; margin-top: 2px;">Ref: ${rule.clause.legal_base || "Tese DZ23"}</p>
        </div>
      `;
    });

    draftHtml += `
        <div style="margin-top: 50px; border-top: 1px solid #000; padding-top: 10px; font-size: 10px; text-align: center;">
          DZ23 LEGAL INFRASTRUCTURE - MINUTA V1 - PROTOCOLO ${interviewId.substring(0, 8).toUpperCase()}
        </div>
      </div>
    `;

    // 4. Gerar PDF e salvar no Vault
    const { doc } = await coreService.generatePdf(
      "TEMPLATE_ID_HOLDER", // O motor usa o ID interno mas aqui passamos o contexto
      variables,
      interview.company_id,
      interview.user_id,
    );

    // 5. A evidência de assinatura exige contrato oficial e não é emitida pelo navegador.
    throw new IntegrationDisabledError("Sign Engine");

    // 6. Atualizar entrevista
    await supabase
      .from("core_contract_interviews")
      .update({ status: "completed" })
      .eq("id", interviewId);

    return doc;
  },
};
