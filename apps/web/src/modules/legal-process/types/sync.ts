export type ProcessUpdateType = "movement" | "publication" | "document" | "deadline";
export type SyncStatus = "pending" | "running" | "completed" | "failed";

export type SyncMetadata = Record<string, unknown>;

export interface StartProcessSyncParams {
  company_id: string;
  process_id?: string;
  source_id?: string;
}

export interface ProcessSource {
  id: string;
  company_id: string;
  name: string;
  source_type: string;
  base_url?: string;
  config: SyncMetadata;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProcessSyncLog {
  id: string;
  company_id: string;
  process_id?: string;
  source_id?: string;
  status: SyncStatus;
  started_at: string;
  finished_at?: string;
  items_synced: number;
  error_message?: string;
  created_at: string;
}

export interface ProcessUpdate {
  id: string;
  company_id: string;
  process_id: string;
  update_type: ProcessUpdateType;
  external_id?: string;
  title: string;
  description?: string;
  update_date: string;
  metadata: SyncMetadata;
  is_processed: boolean;
  processed_at?: string;
  processed_by?: string;
  created_at: string;
}
