import { ProjurisClient } from "./projuris-api";
import { supabase } from "../../../integrations/supabase/client";

export class ProjurisSyncService {
  private client: ProjurisClient;
  private companyId: string;

  constructor(companyId: string) {
    this.companyId = companyId;
    this.client = new ProjurisClient(companyId, supabase);
  }

  private async logSync(
    entityType: string,
    status: string,
    stats: Partial<Record<"processed" | "created" | "updated" | "duration", number>> = {},
    error?: string,
  ) {
    await supabase.from("projuris_sync_logs").insert({
      company_id: this.companyId,
      entity_type: entityType,
      status: status,
      records_processed: stats.processed || 0,
      records_created: stats.created || 0,
      records_updated: stats.updated || 0,
      error_message: error,
      execution_time_ms: stats.duration,
      finished_at: new Date().toISOString(),
    });
  }

  async syncClients() {
    const startTime = Date.now();
    const stats = { processed: 0, created: 0, updated: 0, duration: 0 };

    try {
      const remoteClients = await this.client.getClients();

      for (const remote of remoteClients.items || []) {
        stats.processed++;

        // Check if already mapped
        const { data: mapping } = await supabase
          .from("projuris_client_map")
          .select("client_id")
          .eq("projuris_id", remote.id.toString())
          .eq("company_id", this.companyId)
          .single();

        const clientData = {
          company_id: this.companyId,
          name: remote.nome,
          email: remote.email,
          phone: remote.telefone,
          tax_id: remote.cpfCnpj,
          status: "active",
        };

        if (mapping) {
          await supabase.from("clients").update(clientData).eq("id", mapping.client_id);
          stats.updated++;
        } else {
          const { data: newClient } = await supabase
            .from("clients")
            .insert(clientData)
            .select()
            .single();
          if (newClient) {
            await supabase.from("projuris_client_map").insert({
              company_id: this.companyId,
              projuris_id: remote.id.toString(),
              client_id: newClient.id,
            });
            stats.created++;
          }
        }
      }

      stats.duration = Date.now() - startTime;
      await this.logSync("client", "success", stats);
    } catch (error: unknown) {
      stats.duration = Date.now() - startTime;
      await this.logSync(
        "client",
        "failure",
        stats,
        error instanceof Error ? error.message : "Erro desconhecido na sincronização de clientes",
      );
      throw error;
    }
  }

  async syncProcesses() {
    const startTime = Date.now();
    const stats = { processed: 0, created: 0, updated: 0, duration: 0 };

    try {
      const remoteProcesses = await this.client.getProcesses();

      for (const remote of remoteProcesses.items || []) {
        stats.processed++;

        const { data: mapping } = await supabase
          .from("projuris_process_map")
          .select("process_id")
          .eq("projuris_id", remote.id.toString())
          .eq("company_id", this.companyId)
          .single();

        const processData = {
          company_id: this.companyId,
          title: remote.titulo || `Processo ${remote.numeroProcesso}`,
          process_number: remote.numeroProcesso,
          court: remote.tribunal,
          status: "active",
          description: remote.objeto,
        };

        if (mapping) {
          await supabase.from("processes").update(processData).eq("id", mapping.process_id);
          stats.updated++;
        } else {
          // Robust client matching logic for production
          const clientSearch = await supabase
            .from("clients")
            .select("id")
            .eq("company_id", this.companyId)
            .ilike("name", remote.clienteNome || "")
            .limit(1);

          const clientId = clientSearch.data?.[0]?.id;

          if (!clientId) {
            console.warn(
              `[Sync] Client not found for process ${remote.numeroProcesso}, skipping creation.`,
            );
            continue;
          }

          const { data: newProcess } = await supabase
            .from("processes")
            .insert({ ...processData, client_id: clientId })
            .select()
            .single();

          if (newProcess) {
            await supabase.from("projuris_process_map").insert({
              company_id: this.companyId,
              projuris_id: remote.id.toString(),
              process_id: newProcess.id,
            });
            stats.created++;
          }
        }
      }

      stats.duration = Date.now() - startTime;
      await this.logSync("process", "success", stats);
    } catch (error: unknown) {
      stats.duration = Date.now() - startTime;
      await this.logSync(
        "process",
        "failure",
        stats,
        error instanceof Error ? error.message : "Erro desconhecido na sincronização de processos",
      );
      throw error;
    }
  }

  async syncFull() {
    await this.syncClients();
    await this.syncProcesses();
  }
}
