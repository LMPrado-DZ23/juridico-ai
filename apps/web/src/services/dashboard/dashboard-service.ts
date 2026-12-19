import { supabase } from "@/integrations/supabase/client";
import { getLogger } from "@/services/logger";

const logger = getLogger("DashboardService");

export interface DashboardStats {
  activeClients: number;
  activeProcesses: number;
  weekDeadlines: number;
  upcomingHearings: number;
  pendingContracts: number;
  signedContracts: number;
  expectedFees: number;
  receivedFees: number;
  overdueAmount: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
}

export const dashboardService = {
  async getExecutiveStats(): Promise<DashboardStats> {
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const firstDayOfYear = new Date(now.getFullYear(), 0, 1).toISOString();
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + 7);

      const [
        clientsCount,
        processesCount,
        deadlinesCount,
        hearingsCount,
        pendingContracts,
        signedContracts,
        financeStats,
      ] = await Promise.all([
        // Clientes Ativos
        supabase
          .from("clients")
          .select("id", { count: "exact", head: true })
          .eq("status", "active")
          .is("deleted_at", null),

        // Processos Ativos
        supabase
          .from("processes")
          .select("id", { count: "exact", head: true })
          .eq("status", "active")
          .is("deleted_at", null),

        // Prazos da Semana (events type deadline)
        supabase
          .from("calendar_events")
          .select("id", { count: "exact", head: true })
          .eq("type", "deadline")
          .gte("start_time", now.toISOString())
          .lte("start_time", endOfWeek.toISOString())
          .is("deleted_at", null),

        // Audiências (events type hearing)
        supabase
          .from("calendar_events")
          .select("id", { count: "exact", head: true })
          .eq("type", "hearing")
          .gte("start_time", now.toISOString())
          .is("deleted_at", null),

        // Contratos Pendentes
        supabase
          .from("contracts")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending")
          .is("deleted_at", null),

        // Contratos Assinados
        supabase
          .from("contracts")
          .select("id", { count: "exact", head: true })
          .eq("status", "signed")
          .is("deleted_at", null),

        // Financeiro - Consolidado (Filtering to only relevant transactions)
        supabase
          .from("financial_transactions")
          .select("amount, type, status, transaction_date")
          .eq("type", "income")
          .gte("transaction_date", firstDayOfYear)
          .is("deleted_at", null),
      ]);

      // Process Finance Stats
      let expectedFees = 0;
      let receivedFees = 0;
      let overdueAmount = 0;
      let monthlyRevenue = 0;
      let yearlyRevenue = 0;

      financeStats.data?.forEach((tx) => {
        const amount = Number(tx.amount);

        if (tx.type === "income") {
          if (tx.status === "paid") {
            receivedFees += amount;
            if (tx.transaction_date >= firstDayOfMonth) monthlyRevenue += amount;
            if (tx.transaction_date >= firstDayOfYear) yearlyRevenue += amount;
          } else if (tx.status === "pending") {
            expectedFees += amount;
          } else if (tx.status === "overdue") {
            overdueAmount += amount;
          }
        }
      });

      return {
        activeClients: clientsCount.count || 0,
        activeProcesses: processesCount.count || 0,
        weekDeadlines: deadlinesCount.count || 0,
        upcomingHearings: hearingsCount.count || 0,
        pendingContracts: pendingContracts.count || 0,
        signedContracts: signedContracts.count || 0,
        expectedFees,
        receivedFees,
        overdueAmount,
        monthlyRevenue,
        yearlyRevenue,
      };
    } catch (err) {
      logger.error("Error fetching dashboard stats", { error: err });
      throw err;
    }
  },
};
