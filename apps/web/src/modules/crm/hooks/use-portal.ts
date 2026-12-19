import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiClientError } from "@/services/api-client";
import { useAuth } from "@/hooks/use-auth";
import { portalService } from "../services/portal-service";

/**
 * O vínculo do cliente é resolvido pela identidade autenticada no FastAPI.
 * Nenhum identificador de cliente é aceito, enviado ou derivado pelo navegador.
 */
export const PORTAL_CONTRACT_UNAVAILABLE_MESSAGE =
  "Este módulo ainda não possui um contrato Portal autenticado disponível.";

export const PORTAL_UNAUTHENTICATED_MESSAGE =
  "Entre novamente para consultar os dados vinculados à sua identidade.";

function portalQueryEnabled(loading: boolean, isAuthenticated: boolean) {
  return !loading && isAuthenticated;
}

function useUnavailableQuery<T>(queryKey: readonly string[]) {
  return useQuery<T>({
    queryKey,
    queryFn: () => {
      throw new ApiClientError("unavailable", PORTAL_CONTRACT_UNAVAILABLE_MESSAGE);
    },
    enabled: false,
    retry: false,
  });
}

export function usePortalData() {
  const { loading, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ["portal-summary"],
    queryFn: portalService.getSummary,
    enabled: portalQueryEnabled(loading, isAuthenticated),
    retry: false,
    staleTime: 60_000,
  });
}

export function usePortalProcesses() {
  const { loading, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ["portal-processes"],
    queryFn: portalService.getProcesses,
    enabled: portalQueryEnabled(loading, isAuthenticated),
    retry: false,
    staleTime: 30_000,
  });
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
    mutationFn: async () => {
      throw new ApiClientError("unavailable", PORTAL_CONTRACT_UNAVAILABLE_MESSAGE);
    },
  });
}
