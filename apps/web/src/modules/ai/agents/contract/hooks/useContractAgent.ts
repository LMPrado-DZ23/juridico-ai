import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contractAgentService } from "../services/contractAgentService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function useContractAnalysis(contractId?: string) {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['contract-analysis', contractId],
    queryFn: async () => {
      if (!contractId || !profile) return null;
      
      const analysis = await contractAgentService.analyzeContract(contractId);
      
      await contractAgentService.auditAgentAction(
        'analysis',
        contractId,
        profile.id,
        profile.company_id
      );
      
      return analysis;
    },
    enabled: !!contractId && !!profile,
  });
}

export function useContractAgentAction() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  return useMutation({
    mutationFn: async ({ action, contractId }: { action: string, contractId: string }) => {
      if (!profile) throw new Error("Não autenticado");
      
      await contractAgentService.auditAgentAction(
        action,
        contractId,
        profile.id,
        profile.company_id
      );
      
      return true;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['contract-analysis', variables.contractId] });
      toast.success("Ação processada pela Sofia Contratual");
    }
  });
}
