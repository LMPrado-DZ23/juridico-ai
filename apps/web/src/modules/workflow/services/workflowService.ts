import { supabase } from "@/integrations/supabase/client";
import { WorkflowRunInput, WorkflowStage } from "../types";

export const workflowService = {
  async getStages(companyId: string) {
    const { data, error } = await supabase
      .from("workflow_stages")
      .select("*")
      .eq("company_id", companyId)
      .order("order_index", { ascending: true });
    if (error) throw error;
    return data as WorkflowStage[];
  },

  async getWorkflowRuns(companyId: string) {
    const { data, error } = await supabase
      .from("workflow_runs")
      .select(
        `
        *,
        stage:workflow_stages(*),
        process:processes(title, process_number),
        contract:contracts(title),
        responsible:users(full_name, email)
      `,
      )
      .eq("company_id", companyId)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async updateRunStage(runId: string, stageId: string) {
    const { data, error } = await supabase
      .from("workflow_runs")
      .update({
        current_stage_id: stageId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", runId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getChecklists(runId: string, stageId: string) {
    const { data, error } = await supabase
      .from("workflow_checklists")
      .select("*, items:workflow_checklist_items(*)")
      .eq("workflow_run_id", runId)
      .eq("stage_id", stageId);
    if (error) throw error;
    return data;
  },

  async toggleChecklistItem(itemId: string, isCompleted: boolean, userId: string) {
    const { error } = await supabase
      .from("workflow_checklist_items")
      .update({
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null,
        completed_by: isCompleted ? userId : null,
      })
      .eq("id", itemId);
    if (error) throw error;
  },

  async addComment(runId: string, userId: string, content: string) {
    const { data, error } = await supabase
      .from("workflow_comments")
      .insert({
        workflow_run_id: runId,
        user_id: userId,
        content,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async createWorkflowRun(data: WorkflowRunInput) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", user.id)
      .single();
    if (!profile) throw new Error("Company profile not found");

    const { data: run, error } = await supabase
      .from("workflow_runs")
      .insert({
        ...data,
        company_id: profile.company_id,
      })
      .select()
      .single();

    if (error) throw error;
    return run;
  },

  async updateWorkflowRun(id: string, data: WorkflowRunInput) {
    const { data: run, error } = await supabase
      .from("workflow_runs")
      .update(data)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return run;
  },

  async deleteWorkflowRun(id: string) {
    const { error } = await supabase.from("workflow_runs").delete().eq("id", id);

    if (error) throw error;
  },
};
