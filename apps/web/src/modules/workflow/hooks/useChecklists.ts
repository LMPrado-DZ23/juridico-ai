import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useChecklistTemplates() {
  return useQuery({
    queryKey: ["checklist-templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("checklist_templates")
        .select("*, items:checklist_items_template(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateChecklistFromTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      templateId,
      title,
      processId,
      contractId,
    }: {
      templateId: string;
      title: string;
      processId?: string;
      contractId?: string;
    }) => {
      // 1. Get template and items
      const { data: template, error: tError } = await supabase
        .from("checklist_templates")
        .select("*, items:checklist_items_template(*)")
        .eq("id", templateId)
        .single();
      if (tError) throw tError;

      // 2. Create checklist
      const { data: checklist, error: cError } = await supabase
        .from("checklists")
        .insert([
          {
            template_id: templateId,
            title: title || template.name,
            process_id: processId,
            contract_id: contractId,
            status: "pending",
          },
        ])
        .select()
        .single();
      if (cError) throw cError;

      // 3. Create items
      const items = template.items.map((item: any) => ({
        checklist_id: checklist.id,
        title: item.title,
        description: item.description,
        is_mandatory: item.is_mandatory,
        sequence_order: item.sequence_order,
        status: "pending",
      }));

      const { error: iError } = await supabase.from("checklist_items").insert(items);
      if (iError) throw iError;

      return checklist;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["checklists"] });
      toast.success("Checklist gerado com sucesso!");
    },
  });
}

export function useChecklists(filters?: { processId?: string; contractId?: string }) {
  return useQuery({
    queryKey: ["checklists", filters],
    queryFn: async () => {
      let query = supabase
        .from("checklists")
        .select("*, items:checklist_items(*)")
        .order("created_at", { ascending: false });

      if (filters?.processId) query = query.eq("process_id", filters.processId);
      if (filters?.contractId) query = query.eq("contract_id", filters.contractId);

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateChecklistItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      completedBy,
    }: {
      id: string;
      status: string;
      completedBy?: string;
    }) => {
      const { error } = await supabase
        .from("checklist_items")
        .update({
          status,
          completed_at: status === "completed" ? new Date().toISOString() : null,
          completed_by: completedBy,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["checklists"] });
    },
  });
}
