import { useQuery } from "@tanstack/react-query";
import type { Client, ClientFilters } from "../types";

/**
 * CRM client lookup is intentionally disabled until the tenant-scoped FastAPI
 * contract is homologated. Consumers receive an explicit empty state without
 * querying Supabase or inferring a company from the browser.
 */
export function useClients(filters: ClientFilters = {}) {
  return useQuery<Client[]>({
    queryKey: ["crm-client-lookup-disabled", filters],
    queryFn: async () => [],
    enabled: false,
    staleTime: Infinity,
  });
}
