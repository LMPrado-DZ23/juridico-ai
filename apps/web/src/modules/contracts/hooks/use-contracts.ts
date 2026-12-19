import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contractService } from "../services/contract-service";
import { ContractFilters, ContractCreateData } from "../types";
import { toast } from "sonner";

export function useContracts(filters: ContractFilters = {}) {
  return useQuery({
    queryKey: ["contracts", filters],
    queryFn: () => contractService.listContracts(filters),
  });
}

export function useContract(id: string) {
  return useQuery({
    queryKey: ["contract", id],
    queryFn: () => contractService.getContract(id),
    enabled: !!id,
  });
}

export function useContractTemplates() {
  return useQuery({
    queryKey: ["contract-templates"],
    queryFn: () => contractService.listTemplates(),
  });
}

export function useContractHistory(contractId: string) {
  return useQuery({
    queryKey: ["contract-history", contractId],
    queryFn: () => contractService.getHistory(contractId),
    enabled: !!contractId,
  });
}

export function useCreateContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ContractCreateData) => contractService.createContract(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Contrato criado com sucesso");
    },
    onError: (error: any) => {
      toast.error("Erro ao criar contrato", { description: error.message });
    },
  });
}

export function useUpdateContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ContractCreateData> & { version?: number };
    }) => contractService.updateContract(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      queryClient.invalidateQueries({ queryKey: ["contract", data.id] });
      toast.success("Contrato atualizado");
    },
    onError: (error: any) => {
      toast.error("Erro ao atualizar contrato", { description: error.message });
    },
  });
}

export function useDeleteContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contractService.deleteContract(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Contrato removido com sucesso");
    },
    onError: (error: any) => {
      toast.error("Erro ao remover contrato", { description: error.message });
    },
  });
}
