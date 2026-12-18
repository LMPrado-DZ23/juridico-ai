import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreService } from "../services/coreService";
import { toast } from "sonner";

export const useCoreVault = () => {
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: ({ file, companyId, userId }: { file: File, companyId: string, userId: string }) => 
      coreService.uploadToVault(file, companyId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['core-vault'] });
      toast.success("Documento guardado no cofre com sucesso.");
    },
    onError: (error) => {
      console.error("Vault upload error:", error);
      toast.error("Erro ao fazer upload para o cofre.");
    }
  });

  return {
    upload: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending
  };
};

export const useCoreSign = () => {
  const queryClient = useQueryClient();

  const requestMutation = useMutation({
    mutationFn: ({ docId, signers, companyId }: { docId: string, signers: any[], companyId: string }) => 
      coreService.createSignatureRequest(docId, signers, companyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['core-signatures'] });
      toast.success("Solicitação de assinatura enviada.");
    },
    onError: (error) => {
      console.error("Sign request error:", error);
      toast.error("Erro ao solicitar assinatura.");
    }
  });

  return {
    requestSignature: requestMutation.mutateAsync,
    isRequesting: requestMutation.isPending
  };
};