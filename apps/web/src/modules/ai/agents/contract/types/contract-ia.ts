export type Blueprint = {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  category: string;
  is_active: boolean;
  metadata: any;
  created_at: string;
  updated_at: string;
};

export type BlueprintVersion = {
  id: string;
  blueprint_id: string;
  version: number;
  schema_definition: any;
  template_structure: any;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
};

export type LegalClause = {
  id: string;
  company_id: string;
  title: string;
  content: string;
  risk_level: 'baixo' | 'medio' | 'alto';
  category: string;
  subcategory: string | null;
  approval_status: 'rascunho' | 'em_revisao' | 'homologado' | 'producao' | 'depreciado';
  author_id: string | null;
  reviewer_id: string | null;
  approver_id: string | null;
  legal_base: string | null;
  tags: string[];
  is_standard: boolean;
  revision_history: any[];
  metadata: any;
  created_at: string;
  updated_at: string;
};

export type ClauseSelectionRule = {
  id: string;
  company_id: string;
  blueprint_id: string;
  clause_category: string;
  risk_profile: 'baixo' | 'medio' | 'alto';
  required_clause_id: string;
  priority: number;
  is_active: boolean;
};

export type ContractInterview = {
  id: string;
  company_id: string;
  user_id: string;
  blueprint_id: string;
  blueprint_version_id: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  collected_data: any;
  conversation_history: any[];
  created_at: string;
  updated_at: string;
};
