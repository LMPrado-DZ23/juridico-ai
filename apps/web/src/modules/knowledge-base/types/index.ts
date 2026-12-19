import { Database } from "@/integrations/supabase/types";

export type KnowledgeCategory = 
  | 'Legislação' 
  | 'Jurisprudência' 
  | 'Doutrina' 
  | 'Modelos Internos' 
  | 'Pareceres' 
  | 'Contratos' 
  | 'Manuais' 
  | 'Políticas';

export type KnowledgeDocument = Database['public']['Tables']['knowledge_documents']['Row'];
export type KnowledgeChunk = Database['public']['Tables']['knowledge_chunks']['Row'];

export interface KnowledgeFilters {
  search?: string;
  category?: KnowledgeCategory;
  status?: 'pending' | 'processing' | 'indexed' | 'error';
  tags?: string[];
}

export interface KnowledgeUploadData {
  title: string;
  category: KnowledgeCategory;
  description?: string;
  tags?: string[];
  file: File;
}
