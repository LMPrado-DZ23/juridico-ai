import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jurisprudenceService } from "../services/jurisprudenceService";
import { JurisprudenceFilters } from "../types";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function useJurisprudence(filters: JurisprudenceFilters) {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["jurisprudence", filters, profile?.company_id],
    queryFn: () => {
      if (!profile?.company_id || !profile?.id) return [];
      return jurisprudenceService.search(filters, profile.id, profile.company_id);
    },
    enabled: !!profile?.company_id,
  });
}

export function useJurisprudenceHistory() {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["jurisprudence-history", profile?.id],
    queryFn: () => {
      if (!profile?.id) return [];
      return jurisprudenceService.getHistory(profile.id);
    },
    enabled: !!profile?.id,
  });
}

export function useJurisprudenceFavorites() {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["jurisprudence-favorites", profile?.id],
    queryFn: () => {
      if (!profile?.id) return [];
      return jurisprudenceService.getFavorites(profile.id);
    },
    enabled: !!profile?.id,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: (documentId: string) => {
      if (!profile?.id || !profile?.company_id) throw new Error("Não autenticado");
      return jurisprudenceService.toggleFavorite(documentId, profile.id, profile.company_id);
    },
    onSuccess: (isFavorite) => {
      queryClient.invalidateQueries({ queryKey: ["jurisprudence-favorites"] });
      queryClient.invalidateQueries({ queryKey: ["jurisprudence"] });
      toast.success(isFavorite ? "Adicionado aos favoritos" : "Removido dos favoritos");
    },
    onError: (error: unknown) => {
      toast.error(
        "Erro ao favoritar: " + (error instanceof Error ? error.message : "Erro desconhecido"),
      );
    },
  });
}
