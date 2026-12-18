import { Database } from "@/integrations/supabase/types";

export type Client = Database['public']['Tables']['clients']['Row'] & {
  legal_entity?: Database['public']['Tables']['legal_entities']['Row'] | null;
  tags?: Database['public']['Tables']['client_tags']['Row'][];
  phone_celular?: string | null;
  phone_whatsapp?: string | null;
};

export type LegalEntity = Database['public']['Tables']['legal_entities']['Row'];

export type ClientTimeline = Database['public']['Tables']['client_timeline']['Row'] & {
  user?: { full_name: string } | null;
};

export interface ClientFilters {
  search?: string;
  status?: string;
  category?: string;
  type?: 'individual' | 'company';
  tag?: string;
}

export interface ClientFormData {
  name: string;
  email: string;
  phone: string;
  phone_celular: string;
  phone_whatsapp: string;
  status: string;
  category: string;
  type: 'individual' | 'company';
  // Individual fields
  cpf?: string;
  rg?: string;
  birth_date?: string;
  marital_status?: string;
  occupation?: string;
  // Company fields
  cnpj?: string;
  legal_name?: string;
  trade_name?: string;
  state_registration?: string;
  responsible_name?: string;
  // Common
  address: {
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
  };
}

