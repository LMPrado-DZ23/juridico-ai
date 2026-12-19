import { User } from "@supabase/supabase-js";

export type UserRole = 
  | 'Super Admin' 
  | 'Administrador' 
  | 'Sócio' 
  | 'Advogado' 
  | 'Estagiário' 
  | 'Financeiro' 
  | 'Atendimento' 
  | 'Cliente';

export interface UserProfile {
  id: string;
  company_id: string;
  role_id: string | null;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
  role?: {
    id: string;
    name: UserRole;
    company_id: string;
  } | null;
  permissions?: string[];
}

export interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  permissions: string[];
}

