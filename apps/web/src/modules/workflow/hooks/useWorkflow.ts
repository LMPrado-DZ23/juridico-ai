import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workflowService } from "../services/workflowService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import type { WorkflowRunInput } from "../types";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

export function useWorkflowStages() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["workflow-stages", profile?.company_id],
    queryFn: () => workflowService.getStages(profile!.company_id),
    enabled: !!profile?.company_id,
  });
}

export function useWorkflowRuns() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["workflow-runs", profile?.company_id],
    queryFn: () => workflowService.getWorkflowRuns(profile!.company_id),
    enabled: !!profile?.company_id,
  });
}

export function useUpdateRunStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ runId, stageId }: { runId: string; stageId: string }) =>
      workflowService.updateRunStage(runId, stageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-runs"] });
      toast.success("Estágio atualizado");
    },
  });
}

export function useToggleChecklistItem() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  return useMutation({
    mutationFn: ({ itemId, isCompleted }: { itemId: string; isCompleted: boolean }) =>
      workflowService.toggleChecklistItem(itemId, isCompleted, profile!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-checklists"] });
    },
  });
}

export function useCreateWorkflowRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: WorkflowRunInput) => workflowService.createWorkflowRun(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-runs"] });
      toast.success("Fluxo iniciado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao iniciar fluxo", { description: errorMessage(error) });
    },
  });
}

export function useUpdateWorkflowRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: WorkflowRunInput }) =>
      workflowService.updateWorkflowRun(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-runs"] });
      toast.success("Fluxo atualizado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao atualizar fluxo", { description: errorMessage(error) });
    },
  });
}

export function useDeleteWorkflowRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workflowService.deleteWorkflowRun(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow-runs"] });
      toast.success("Fluxo removido com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao remover fluxo", { description: errorMessage(error) });
    },
  });
}
