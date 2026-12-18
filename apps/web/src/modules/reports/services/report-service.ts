import { supabase } from "@/integrations/supabase/client";
import { ReportType, ExportFormat, ReportFilters } from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("ReportService");

export const reportService = {
  async generateData(type: ReportType, filters: ReportFilters) {
    logger.info(`Generating report data: ${type}`, { filters });

    // Log audit for report generation
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", user.id)
        .single();
      if (profile) {
        await supabase.from("audit_logs").insert({
          company_id: profile.company_id,
          user_id: user.id,
          action: "export",
          entity_name: "reports",
          entity_id: crypto.randomUUID(),
          new_data: JSON.parse(JSON.stringify({ type, filters })),
        });
      }
    }

    let query;
    switch (type) {
      case "clients":
        query = supabase.from("clients").select("*, legal_entity:legal_entities(*)");
        break;
      case "processes":
        query = supabase.from("processes").select("*, client:clients(name)");
        break;
      case "finance":
        query = supabase
          .from("financial_transactions")
          .select("*, client:clients(name), category:financial_categories(name)");
        break;
      case "contracts":
        query = supabase.from("contracts").select("*, client:clients(name)");
        break;
      case "deadlines":
        query = supabase
          .from("calendar_events")
          .select("*, process:processes(title)")
          .eq("type", "deadline");
        break;
      case "productivity":
        query = supabase.from("audit_logs").select("*, user:users(full_name)");
        break;
      default:
        throw new Error("Invalid report type");
    }

    if (filters.start_date) query = query.gte("created_at", filters.start_date);
    if (filters.end_date) query = query.lte("created_at", filters.end_date);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async exportReport(type: ReportType, format: ExportFormat, filters: ReportFilters) {
    logger.info(`Exporting report: ${type} as ${format}`, { filters });
    throw new Error(
      `Exportação de relatórios (${type}/${format}) indisponível: o contrato oficial ainda não fornece um arquivo validado.`,
    );
  },
};
