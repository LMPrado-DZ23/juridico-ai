import { useQuery } from "@tanstack/react-query";
import { supabase } from "../integrations/supabase/client";

export function useFeatureFlags() {
  return useQuery({
    queryKey: ['feature-flags'],
    staleTime: 1000 * 60 * 30, // 30 minutes
    queryFn: async () => {
      const { data, error } = await supabase
        .from('feature_flags')
        .select('*');
      if (error) throw error;
      
      const flags: Record<string, boolean> = {};
      data.forEach(flag => {
        flags[flag.name] = !!flag.is_enabled;
      });
      return flags;
    }
  });
}

export function useFeatureEnabled(name: string) {
  const { data: flags } = useFeatureFlags();
  return !!flags?.[name];
}
