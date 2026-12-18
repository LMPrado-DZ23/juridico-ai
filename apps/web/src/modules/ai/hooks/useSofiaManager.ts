import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useSofiaManagerAnalyses = () => {
  return useQuery({
    queryKey: ["sofia-manager-analyses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sofia_manager_analyses")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });
};

export const useSofiaManagerRecommendations = () => {
  return useQuery({
    queryKey: ["sofia-manager-recommendations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sofia_manager_recommendations")
        .select("*")
        .eq("status", "pending")
        .order("priority", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
};

export const useSofiaManagerAlerts = () => {
  return useQuery({
    queryKey: ["sofia-manager-alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sofia_manager_alerts")
        .select("*")
        .eq("is_resolved", false)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
};

export const useLawyerWorkload = () => {
  return useQuery({
    queryKey: ["lawyer-workload-summary"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_lawyer_workload_summary");
      if (error) throw error;
      return data;
    },
  });
};
