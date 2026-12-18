import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard/dashboard-service";

export function useExecutiveDashboard() {
  return useQuery({
    queryKey: ["executive-dashboard-stats"],
    queryFn: () => dashboardService.getExecutiveStats(),
    refetchInterval: 1000 * 60 * 5,
  });
}
