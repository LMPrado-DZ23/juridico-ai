import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { financeService } from "../services/finance-service";
import { FinanceFilters, TransactionCreateData } from "../types";
import { toast } from "sonner";

export function useTransactions(filters: FinanceFilters = {}) {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => financeService.listTransactions(filters),
  });
}

export function useAccounts() {
  return useQuery({
    queryKey: ['financial-accounts'],
    queryFn: () => financeService.listAccounts(),
  });
}

export function useFinancialCategories(type?: 'income' | 'expense') {
  return useQuery({
    queryKey: ['financial-categories', type],
    queryFn: () => financeService.listCategories(type),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: TransactionCreateData) => financeService.createTransaction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['financial-accounts'] });
      toast.success("Transação lançada com sucesso");
    },
    onError: (error: any) => {
      toast.error("Erro ao lançar transação", { description: error.message });
    }
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<TransactionCreateData> }) => 
      financeService.updateTransaction(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['financial-accounts'] });
      toast.success("Transação atualizada com sucesso");
    },
    onError: (error: any) => {
      toast.error("Erro ao atualizar transação", { description: error.message });
    }
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => financeService.deleteTransaction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['financial-accounts'] });
      toast.success("Transação removida com sucesso");
    },
    onError: (error: any) => {
      toast.error("Erro ao remover transação", { description: error.message });
    }
  });
}

export function useFinancialSummary() {
  return useQuery({
    queryKey: ['financial-summary'],
    queryFn: () => financeService.getFinancialSummary(),
  });
}
