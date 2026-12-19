import { Database } from "@/integrations/supabase/types";

export type FinancialTransaction = Database['public']['Tables']['financial_transactions']['Row'] & {
  category?: { id: string, name: string, type: string } | null;
  client?: { id: string, name: string } | null;
  process?: { id: string, title: string, process_number: string | null } | null;
  account?: { id: string, name: string } | null;
};

export type FinancialAccount = Database['public']['Tables']['financial_accounts']['Row'];
export type FinancialCategory = Database['public']['Tables']['financial_categories']['Row'];

export type PaymentMethod = 'pix' | 'boleto' | 'transfer' | 'card' | 'cash';
export type TransactionStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';
export type TransactionType = 'income' | 'expense';

export interface FinanceFilters {
  start_date?: string;
  end_date?: string;
  status?: TransactionStatus;
  type?: TransactionType;
  category_id?: string;
  client_id?: string;
  account_id?: string;
}

export interface TransactionCreateData {
  account_id: string;
  category_id?: string;
  client_id?: string;
  process_id?: string;
  contract_id?: string;
  type: TransactionType;
  amount: number;
  description: string;
  transaction_date: string;
  payment_method: PaymentMethod;
  status: TransactionStatus;
}
