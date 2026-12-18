import { supabase } from "@/integrations/supabase/client";
import { 
  FinancialTransaction, 
  FinancialAccount, 
  FinancialCategory, 
  FinanceFilters, 
  TransactionCreateData 
} from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("FinanceService");

export const financeService = {
  async listTransactions(filters: FinanceFilters = {}): Promise<FinancialTransaction[]> {
    try {
      let query = supabase
        .from('financial_transactions')
        .select(`
          *,
          category:financial_categories(id, name, type),
          client:clients(id, name),
          process:processes(id, title, process_number),
          account:financial_accounts(id, name)
        `)
        .is('deleted_at', null);

      if (filters.start_date) query = query.gte('transaction_date', filters.start_date);
      if (filters.end_date) query = query.lte('transaction_date', filters.end_date);
      if (filters.status) query = query.eq('status', filters.status);
      if (filters.type) query = query.eq('type', filters.type);
      if (filters.category_id) query = query.eq('category_id', filters.category_id);
      if (filters.client_id) query = query.eq('client_id', filters.client_id);
      if (filters.account_id) query = query.eq('account_id', filters.account_id);

      const { data, error } = await query.order('transaction_date', { ascending: false });

      if (error) throw error;
      return data as unknown as FinancialTransaction[];
    } catch (err) {
      logger.error("Error listing financial transactions", { error: err, filters });
      throw err;
    }
  },

  async listAccounts(): Promise<FinancialAccount[]> {
    const { data, error } = await supabase
      .from('financial_accounts')
      .select('*')
      .is('deleted_at', null)
      .order('name');
    
    if (error) throw error;
    return data;
  },

  async listCategories(type?: 'income' | 'expense'): Promise<FinancialCategory[]> {
    let query = supabase.from('financial_categories').select('*');
    if (type) query = query.eq('type', type);
    
    const { data, error } = await query.order('name');
    if (error) throw error;
    return data;
  },

  async createTransaction(data: TransactionCreateData): Promise<FinancialTransaction> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (!profile) throw new Error("Company profile not found");

    const { data: transaction, error } = await supabase
      .from('financial_transactions')
      .insert({
        ...data,
        company_id: profile.company_id,
      })
      .select()
      .single();

    if (error) throw error;
    return transaction as unknown as FinancialTransaction;
  },

  async updateTransaction(id: string, data: Partial<TransactionCreateData>): Promise<FinancialTransaction> {
    const { data: transaction, error } = await supabase
      .from('financial_transactions')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return transaction as unknown as FinancialTransaction;
  },

  async deleteTransaction(id: string): Promise<void> {
    const { error } = await supabase
      .from('financial_transactions')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;
  },

  async getFinancialSummary() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (!profile) throw new Error("Company profile not found");

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString();

    // 1. Get all non-deleted transactions for the company
    const { data: txs, error } = await supabase
      .from('financial_transactions')
      .select('amount, type, status, transaction_date')
      .eq('company_id', profile.company_id)
      .is('deleted_at', null);

    if (error) throw error;

    const summary = {
      saldo_atual: 0,
      receita_mensal: 0,
      receita_anual: 0,
      honorarios_pendentes: 0,
      honorarios_recebidos: 0,
      inadimplencia: 0
    };

    txs.forEach(tx => {
      const amt = Number(tx.amount);
      const isPaid = tx.status === 'paid';
      const isIncome = tx.type === 'income';
      const isPending = tx.status === 'pending';
      const isOverdue = tx.status === 'overdue';

      // Saldo Atual (Income Paid - Expense Paid)
      if (isPaid) {
        if (isIncome) summary.saldo_atual += amt;
        else summary.saldo_atual -= amt;
      }

      // Receita Mensal (Income Paid this month)
      if (isIncome && isPaid && tx.transaction_date >= startOfMonth) {
        summary.receita_mensal += amt;
      }

      // Receita Anual (Income Paid this year)
      if (isIncome && isPaid && tx.transaction_date >= startOfYear) {
        summary.receita_anual += amt;
      }

      // Honorários Recebidos (All Income Paid)
      if (isIncome && isPaid) {
        summary.honorarios_recebidos += amt;
      }

      // Honorários Pendentes (Income Pending)
      if (isIncome && isPending) {
        summary.honorarios_pendentes += amt;
      }

      // Inadimplência (Income Overdue)
      if (isIncome && isOverdue) {
        summary.inadimplencia += amt;
      }
    });

    return summary;
  }
};
