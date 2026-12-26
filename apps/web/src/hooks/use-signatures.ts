import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { signatureService } from "../services/signatures/signature-service";

export function useSignatures(filters?: { contractId?: string; documentId?: string }) {
  return useQuery({
    queryKey: ["signatures", filters],
    queryFn: () => signatureService.listSignatures(filters),
  });
}

export function useSendForSignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      contractId?: string;
      documentId?: string;
      signers: Array<{ name: string; email: string }>;
    }) => signatureService.sendForSignature(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["signatures"] });
    },
  });
}

export function useUpdateSignatureStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => signatureService.updateStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["signatures"] });
    },
  });
}
