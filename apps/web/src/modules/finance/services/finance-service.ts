import {
  FinancialTransaction,
  FinancialAccount,
  FinancialCategory,
  FinanceFilters,
  TransactionCreateData,
} from "../types";

export const FINANCE_UNAVAILABLE_MESSAGE =
  "Financeiro indisponível: o módulo ainda não possui contrato operacional tenant-scoped autorizado neste ambiente.";

export class FinanceUnavailableError extends Error {
  constructor() {
    super(FINANCE_UNAVAILABLE_MESSAGE);
    this.name = "FinanceUnavailableError";
  }
}

const unavailable = async (): Promise<never> => {
  throw new FinanceUnavailableError();
};

export const financeService = {
  listTransactions: (_filters: FinanceFilters = {}): Promise<FinancialTransaction[]> =>
    unavailable(),
  listAccounts: (): Promise<FinancialAccount[]> => unavailable(),
  listCategories: (_type?: "income" | "expense"): Promise<FinancialCategory[]> => unavailable(),
  createTransaction: (_data: TransactionCreateData): Promise<FinancialTransaction> => unavailable(),
  updateTransaction: (
    _id: string,
    _data: Partial<TransactionCreateData>,
  ): Promise<FinancialTransaction> => unavailable(),
  deleteTransaction: (_id: string): Promise<void> => unavailable(),
  getFinancialSummary: () => unavailable(),
};
