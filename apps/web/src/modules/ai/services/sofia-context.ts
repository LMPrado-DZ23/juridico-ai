import { supabase } from "@/integrations/supabase/client";

export class SofiaContextService {
  /**
   * Enrich Sofia's context with Projuris ADV data for a specific process
   */
  static async getProcessContext(processId: string) {
    const { data: mapping } = await supabase
      .from("projuris_process_map")
      .select("projuris_id")
      .eq("process_id", processId)
      .single();

    if (!mapping) return null;

    // Fetch related logs or sync data to provide context
    const { data: logs } = await supabase
      .from("projuris_sync_logs")
      .select("*")
      .eq("entity_type", "process")
      .order("created_at", { ascending: false })
      .limit(5);

    return {
      source: "Projuris ADV",
      external_id: mapping.projuris_id,
      last_sync_logs: logs,
    };
  }

  /**
   * Search external knowledge from Projuris via AI Gateway integration
   */
  static async searchExternal(query: string, company_id: string) {
    const { data } = await supabase.functions.invoke("sofia-rag-engine", {
      body: {
        query,
        company_id,
        agent_code: "sofia_legal",
        search_external: true,
      },
    });
    return data?.external_results || [];
  }
}
