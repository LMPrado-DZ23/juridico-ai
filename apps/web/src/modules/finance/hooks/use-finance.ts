import { useMutation, useQuery } from "@tanstack/react-query";
import { financeService } from "../services/finance-service";
import { FinanceFilters, TransactionCreateData } from "../types";

const unavailableQueryOptions = { enabled: false, retry: false, refetchOnWindowFocus: false };

export function useTransactions(filters: FinanceFilters = {}) {
  return useQuery({
    queryKey: ["transactions", filters],
    queryFn: () => financeService.listTransactions(filters),
    ...unavailableQueryOptions,
  });
}
export function useAccounts() {
  return useQuery({
    queryKey: ["financial-accounts"],
    queryFn: financeService.listAccounts,
    ...unavailableQueryOptions,
  });
}
export function useFinancialCategories(type?: "income" | "expense") {
  return useQuery({
    queryKey: ["financial-categories", type],
    queryFn: () => financeService.listCategories(type),
    ...unavailableQueryOptions,
  });
}
export function useCreateTransaction() {
  return useMutation({
    mutationFn: (data: TransactionCreateData) => financeService.createTransaction(data),
    retry: false,
  });
}
export function useUpdateTransaction() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TransactionCreateData> }) =>
      financeService.updateTransaction(id, data),
    retry: false,
  });
}
export function useDeleteTransaction() {
  return useMutation({
    mutationFn: (id: string) => financeService.deleteTransaction(id),
    retry: false,
  });
}
export function useFinancialSummary() {
  return useQuery({
    queryKey: ["financial-summary"],
    queryFn: financeService.getFinancialSummary,
    ...unavailableQueryOptions,
  });
}
