import type { Json } from "@/integrations/supabase/types";

export type WorkflowStatus = "active" | "paused" | "completed" | "cancelled";
export type WorkflowPriority = "low" | "medium" | "high" | "critical";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface WorkflowRunInput {
  process_id?: string;
  contract_id?: string;
  current_stage_id?: string;
  responsible_id?: string;
  status: WorkflowStatus;
  priority: WorkflowPriority;
  due_date?: string;
  metadata?: Json;
}

export interface WorkflowStage {
  id: string;
  company_id: string;
  name: string;
  description?: string;
  order_index: number;
  color?: string;
  created_at: string;
}

export interface WorkflowRun {
  id: string;
  company_id: string;
  process_id?: string;
  contract_id?: string;
  current_stage_id: string;
  responsible_id?: string;
  status: WorkflowStatus;
  priority: WorkflowPriority;
  due_date?: string;
  metadata?: Json;
  created_at: string;
  updated_at: string;
  stage?: WorkflowStage;
  process?: { title: string; process_number: string };
  contract?: { title: string };
  responsible?: { full_name: string; email: string };
}

export interface WorkflowChecklist {
  id: string;
  workflow_run_id: string;
  stage_id: string;
  title: string;
  created_at: string;
  items?: WorkflowChecklistItem[];
}

export interface WorkflowChecklistItem {
  id: string;
  checklist_id: string;
  description: string;
  is_completed: boolean;
  completed_at?: string;
  completed_by?: string;
  created_at: string;
}

export interface WorkflowComment {
  id: string;
  workflow_run_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: { full_name: string };
}
