import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { contractIAService } from "../services/contractIAService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export const useContractBlueprints = () => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ["contract-blueprints", profile?.company_id],
    queryFn: () => {
      if (!profile?.company_id) return [];
      return contractIAService.listBlueprints(profile.company_id);
    },
    enabled: !!profile?.company_id,
  });
};

export const useStartInterview = () => {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: (blueprintId: string) => {
      if (!profile?.company_id || !profile?.id) throw new Error("Não autenticado");
      return contractIAService.createInterview(blueprintId, profile.company_id, profile.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract-interviews"] });
      // Redução de atrito: Toast com ação imediata
      toast.success("Entrevista iniciada com Sofia.", {
        description: "Você pode retomar de onde parou a qualquer momento.",
      });
    },
  });
};

export const useGenerateMinuta = () => {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: ({ interviewId, riskProfile }: { interviewId: string; riskProfile: string }) => {
      if (!profile) throw new Error("Não autenticado");
      return contractIAService.generateDraftV1(interviewId, riskProfile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["core-vault"] });
      queryClient.invalidateQueries({ queryKey: ["contract-interviews"] });
      toast.success("Minuta V1 gerada e armazenada no Vault!", {
        description: "O Certificado de Evidência inicial foi emitido.",
      });
    },
    onError: (err: unknown) => {
      toast.error(
        "Erro ao gerar minuta: " + (err instanceof Error ? err.message : "Erro desconhecido"),
      );
    },
  });
};
