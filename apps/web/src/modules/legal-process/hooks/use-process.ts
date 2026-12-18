import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { processService } from "../services/process-service";
import { ProcessFilters, ProcessFormData, ProcessResponsibleSchema } from "../types";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export function useProcesses(filters: ProcessFilters = {}) {
  return useQuery({
    queryKey: ["processes", filters],
    queryFn: () => processService.listProcesses(filters),
  });
}

export function useProcess(id: string) {
  return useQuery({
    queryKey: ["process", id],
    queryFn: () => processService.getProcess(id),
    enabled: !!id,
  });
}

export function useProcessParties(processId: string) {
  return useQuery({
    queryKey: ["process-parties", processId],
    queryFn: () => processService.getParties(processId),
    enabled: !!processId,
  });
}

export function useProcessEvents(processId: string) {
  return useQuery({
    queryKey: ["process-events", processId],
    queryFn: () => processService.getEvents(processId),
    enabled: !!processId,
  });
}

export function useProcessReminders(processId: string) {
  return useQuery({
    queryKey: ["process-reminders", processId],
    queryFn: () => processService.getReminders(processId),
    enabled: !!processId,
  });
}

export function useProcessFees(processId: string) {
  return useQuery({
    queryKey: ["process-fees", processId],
    queryFn: () => processService.getFees(processId),
    enabled: !!processId,
  });
}

export function useProcessClasses() {
  return useQuery({
    queryKey: ["process-classes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("process_classes").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useProcessSubjects() {
  return useQuery({
    queryKey: ["process-subjects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("process_subjects").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useProcessResponsibles() {
  useAuth();
  return useQuery({
    queryKey: ["process-responsibles"],
    queryFn: async () => {
      const { apiRequest } = await import("@/services/api-client");
      return apiRequest("/api/v1/usuarios/responsaveis", {
        method: "GET",
        schema: ProcessResponsibleSchema.array(),
      });
    },
  });
}

export function useCreateProcess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProcessFormData) => processService.createProcess(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      toast.success("Processo cadastrado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao cadastrar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}

export function useUpdateProcess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProcessFormData> }) =>
      processService.updateProcess(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      queryClient.invalidateQueries({ queryKey: ["process", data.id] });
      toast.success("Processo atualizado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao atualizar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}

export function useArchiveProcess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => processService.archiveProcess(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      toast.success("Processo arquivado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao arquivar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}

export function useReactivateProcess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => processService.reactivateProcess(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      toast.success("Processo reativado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao reativar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}
