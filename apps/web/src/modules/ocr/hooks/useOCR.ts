import { useMutation, useQuery } from "@tanstack/react-query";
import { ocrService } from "../services/ocrService";

export function useDocumentExtractions(documentId?: string) {
  return useQuery({
    queryKey: ["document-extractions", documentId],
    queryFn: () => ocrService.getExtractions(documentId as string),
    enabled: false,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useValidateExtraction() {
  return useMutation({
    mutationFn: (extractionId: string) => ocrService.validateExtraction(extractionId, ""),
    retry: false,
  });
}

export function useHandleSuggestion() {
  return useMutation({
    mutationFn: ({
      suggestionId,
      status,
    }: {
      suggestionId: string;
      status: "accepted" | "rejected";
    }) => ocrService.handleSuggestion(suggestionId, status),
    retry: false,
  });
}
