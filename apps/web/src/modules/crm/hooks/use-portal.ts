import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiClientError } from "@/services/api-client";

/**
 * O Portal não pode descobrir o cliente por e-mail nem consultar tabelas
 * privadas diretamente do navegador. O contrato FastAPI tenant-scoped ainda
 * não foi disponibilizado/verificado, então todos os hooks falham fechado.
 */
export const PORTAL_CONTRACT_UNAVAILABLE_MESSAGE =
  "O Portal do Cliente está temporariamente indisponível até a API autenticada e tenant-scoped ser disponibilizada.";

export function portalContractUnavailable(): never {
  throw new ApiClientError("unavailable", PORTAL_CONTRACT_UNAVAILABLE_MESSAGE);
}

function useUnavailableQuery<T>(queryKey: readonly string[]) {
  return useQuery<T>({
    queryKey,
    queryFn: portalContractUnavailable,
    retry: false,
  });
}

export function usePortalData() {
  return useUnavailableQuery(["portal-summary"]);
}

export function usePortalProcesses() {
  return useUnavailableQuery(["portal-processes"]);
}

export function usePortalContracts() {
  return useUnavailableQuery(["portal-contracts"]);
}

export function usePortalDocuments() {
  return useUnavailableQuery(["portal-documents"]);
}

export function usePortalNotifications() {
  return useUnavailableQuery(["portal-notifications"]);
}

export function usePortalRequests() {
  return useUnavailableQuery(["portal-requests"]);
}

export function useCreatePortalRequest() {
  return useMutation({
    mutationFn: portalContractUnavailable,
  });
}
