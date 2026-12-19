import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { crmService } from "../services/crm-service";
import { ClientFilters, ClientFormData } from "../types";
import { toast } from "sonner";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

export function useClients(filters: ClientFilters = {}) {
  return useQuery({
    queryKey: ["clients", filters],
    queryFn: () => crmService.listClients(filters),
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ["client", id],
    queryFn: () => crmService.getClient(id),
    enabled: !!id,
  });
}

export function useClientTimeline(clientId: string) {
  return useQuery({
    queryKey: ["client-timeline", clientId],
    queryFn: () => crmService.getTimeline(clientId),
    enabled: !!clientId,
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ClientFormData) => crmService.createClient(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Cliente cadastrado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao cadastrar cliente", { description: errorMessage(error) });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ClientFormData> }) =>
      crmService.updateClient(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["client", data.id] });
      toast.success("Cliente atualizado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao atualizar cliente", { description: errorMessage(error) });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => crmService.deleteClient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Cliente removido com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao remover cliente", { description: errorMessage(error) });
    },
  });
}
