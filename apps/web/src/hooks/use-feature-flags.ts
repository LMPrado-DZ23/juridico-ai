import { useQuery } from "@tanstack/react-query";
import { PilotFlagsSchema, PILOT_FLAGS_PATH } from "@dz23/contracts";
import { apiRequest } from "@/services/api-client";
import { useAuth } from "@/hooks/use-auth";

export function useFeatureFlags() {
  const { user, profile } = useAuth();
  return useQuery({
    queryKey: ["feature-flags", user?.id, profile?.company_id],
    enabled: Boolean(user?.id && profile?.company_id),
    staleTime: 0,
    retry: false,
    queryFn: () => apiRequest(PILOT_FLAGS_PATH, { schema: PilotFlagsSchema }),
  });
}

export function useFeatureEnabled(name: string) {
  const { data: flags } = useFeatureFlags();
  return flags?.[name] === true;
}
