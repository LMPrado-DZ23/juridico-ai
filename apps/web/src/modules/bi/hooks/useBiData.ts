import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useBiExecutiveSummary = (startDate: string, endDate: string) => {
  return useQuery({
    queryKey: ["bi-executive-summary", startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_bi_executive_summary", {
        p_start_date: startDate,
        p_end_date: endDate,
      });
      if (error) throw error;
      return data[0];
    },
  });
};

export const useBiFinancialEvolution = (startDate: string, endDate: string) => {
  return useQuery({
    queryKey: ["bi-financial-evolution", startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_bi_financial_evolution", {
        p_start_date: startDate,
        p_end_date: endDate,
      });
      if (error) throw error;
      return data;
    },
  });
};

export const useBiProcessDistribution = (type: "area" | "lawyer") => {
  return useQuery({
    queryKey: ["bi-process-distribution", type],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_bi_processes_distribution", {
        p_type: type,
      });
      if (error) throw error;
      return data;
    },
  });
};

export const useBiRevenueBreakdown = (type: "client" | "area") => {
  return useQuery({
    queryKey: ["bi-revenue-breakdown", type],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_bi_revenue_breakdown", {
        p_type: type,
      });
      if (error) throw error;
      return data;
    },
  });
};

export const useBiProductivityStats = (startDate: string, endDate: string) => {
  return useQuery({
    queryKey: ["bi-productivity-stats", startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_bi_productivity_stats", {
        p_start_date: startDate,
        p_end_date: endDate,
      });
      if (error) throw error;
      return data;
    },
  });
};
