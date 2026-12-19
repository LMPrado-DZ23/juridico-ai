import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agendaService } from "../services/agenda-service";
import { AgendaFilters, AgendaEventFormData } from "../types";
import { toast } from "sonner";

export function useAgenda(filters: AgendaFilters = {}) {
  return useQuery({
    queryKey: ["agenda", filters],
    queryFn: () => agendaService.listEvents(filters),
  });
}

export function useCreateAgendaEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AgendaEventFormData) => agendaService.createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agenda"] });
      toast.success("Evento agendado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao agendar evento", {
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });
}

export function useUpdateAgendaEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AgendaEventFormData> }) =>
      agendaService.updateEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agenda"] });
      toast.success("Evento atualizado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao atualizar evento", {
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });
}
