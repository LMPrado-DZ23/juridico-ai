import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard/dashboard-service";

const emptyStats = {
  activeClients: 0,
  activeProcesses: 0,
  weekDeadlines: 0,
  upcomingHearings: 0,
  pendingContracts: 0,
  signedContracts: 0,
  expectedFees: 0,
  receivedFees: 0,
  overdueAmount: 0,
  monthlyRevenue: 0,
  yearlyRevenue: 0,
};

export function useExecutiveDashboard() {
  return useQuery({
    queryKey: ['executive-dashboard-stats'],
    queryFn: async () => {
      try {
        return await Promise.race([
          dashboardService.getExecutiveStats(),
          new Promise<typeof emptyStats>((resolve) => window.setTimeout(() => resolve(emptyStats), 4000)),
        ]);
      } catch (error) {
        console.error("[useExecutiveDashboard] Error:", error);
        return emptyStats;
      }
    },
    refetchInterval: 1000 * 60 * 5,
  });
}
