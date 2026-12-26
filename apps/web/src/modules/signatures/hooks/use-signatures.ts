import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { signatureService } from "../services/signature-service";
import { SignatureFilters, RequestSignatureData } from "../types";
import { toast } from "sonner";

export function useSignatures(filters: SignatureFilters = {}) {
  return useQuery({
    queryKey: ["signatures", filters],
    queryFn: () => signatureService.listSignatures(filters),
  });
}

export function useSignature(id: string) {
  return useQuery({
    queryKey: ["signature", id],
    queryFn: () => signatureService.getSignature(id),
    enabled: !!id,
  });
}

export function useSignatureHistory(signatureId: string) {
  return useQuery({
    queryKey: ["signature-history", signatureId],
    queryFn: () => signatureService.getSignatureHistory(signatureId),
    enabled: !!signatureId,
  });
}

export function useRequestSignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RequestSignatureData) => signatureService.requestSignature(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["signatures"] });
    },
    onError: (error: unknown) => {
      toast.error("Erro ao solicitar assinatura", {
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });
}
