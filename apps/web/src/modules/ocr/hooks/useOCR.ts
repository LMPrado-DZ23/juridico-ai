import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ocrService } from "../services/ocrService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function useDocumentExtractions(documentId?: string) {
  return useQuery({
    queryKey: ['document-extractions', documentId],
    queryFn: () => {
      if (!documentId) return [];
      return ocrService.getExtractions(documentId);
    },
    enabled: !!documentId,
  });
}

export function useValidateExtraction() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: (extractionId: string) => {
      if (!profile?.id) throw new Error("Não autenticado");
      return ocrService.validateExtraction(extractionId, profile.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-extractions'] });
      toast.success("Extração validada com sucesso!");
    },
  });
}

export function useHandleSuggestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ suggestionId, status }: { suggestionId: string, status: 'accepted' | 'rejected' }) => {
      return ocrService.handleSuggestion(suggestionId, status);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['document-extractions'] });
      if (data.status === 'accepted') {
        toast.success("Sugestão aceita! O cadastro foi atualizado.");
      } else {
        toast.info("Sugestão rejeitada.");
      }
    },
  });
}
