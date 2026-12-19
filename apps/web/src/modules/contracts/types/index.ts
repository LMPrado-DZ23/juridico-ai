import { Database } from "@/integrations/supabase/types";

export type Contract = Database['public']['Tables']['contracts']['Row'] & {
  client?: { id: string, name: string } | null;
  process?: { id: string, title: string, process_number: string | null } | null;
  template?: { id: string, name: string } | null;
};

export type ContractTemplate = Database['public']['Tables']['contract_templates']['Row'];
export type ContractHistory = Database['public']['Tables']['contract_history']['Row'] & {
  created_by_user?: { full_name: string } | null;
};

export type ContractCategory = 
  | 'Honorários' 
  | 'Consultoria' 
  | 'Correspondência' 
  | 'Acordo' 
  | 'Procuração' 
  | 'Prestação de Serviços';

export interface ContractFilters {
  search?: string;
  status?: string;
  client_id?: string;
  template_id?: string;
}

export interface ContractCreateData {
  title: string;
  content: string;
  client_id?: string;
  process_id?: string;
  template_id?: string;
  status: 'draft' | 'pending' | 'signed' | 'expired';
}
