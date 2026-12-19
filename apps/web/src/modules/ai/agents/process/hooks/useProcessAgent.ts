import { useQuery, useMutation } from "@tanstack/react-query";
import { processAgentService } from "../services/processAgentService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function useProcessAnalysis(processId?: string) {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['process-analysis', processId],
    queryFn: async () => {
      if (!processId || !profile) return null;
      
      const analysis = await processAgentService.generateProcessSummary(processId);
      
      // Audit action
      await processAgentService.auditAgentAction(
        'analysis',
        processId,
        profile.id,
        profile.company_id
      );
      
      return analysis;
    },
    enabled: !!processId && !!profile,
  });
}

export function useProcessAgentAction() {
  const { profile } = useAuth();

  return useMutation({
    mutationFn: async ({ action, processId }: { action: string, processId: string }) => {
      if (!profile) throw new Error("Não autenticado");
      
      await processAgentService.auditAgentAction(
        action,
        processId,
        profile.id,
        profile.company_id
      );
      
      return true;
    },
    onSuccess: () => {
      toast.success("Ação processada pela Sofia");
    }
  });
}
