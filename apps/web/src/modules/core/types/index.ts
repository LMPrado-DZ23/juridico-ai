export type AuditLog = {
  id: string;
  company_id: string;
  user_id: string | null;
  entity_type: string;
  entity_id: string;
  action: string;
  old_data: unknown;
  new_data: unknown;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
};

export type VaultDocument = {
  id: string;
  company_id: string;
  owner_id: string;
  name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  checksum_sha256: string | null;
  is_encrypted: boolean;
  metadata: Record<string, unknown>;
  version: number;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type CoreSignature = {
  id: string;
  company_id: string;
  document_id: string | null;
  signer_name: string;
  signer_email: string;
  signer_cpf: string | null;
  signing_order: number;
  status: "pending" | "signed" | "rejected" | "expired";
  signature_hash: string | null;
  signed_hash: string | null;
  signed_at: string | null;
  ip_address: string | null;
  user_agent: string | null;
  expires_at: string | null;
  certificate_payload: Record<string, unknown>;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type CoreWorkflow = {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type CoreWorkflowStep = {
  id: string;
  workflow_id: string;
  name: string;
  order_index: number;
  config: Record<string, unknown>;
  created_at: string;
};

export type CoreWorkflowRun = {
  id: string;
  company_id: string;
  workflow_id: string;
  current_step_id: string;
  entity_type: string;
  entity_id: string;
  status: "active" | "completed" | "cancelled";
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};
