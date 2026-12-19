import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

export interface Automation {
  id: string;
  name: string;
  description: string;
  trigger_type: string;
  trigger_config: Json;
  is_active: boolean;
  actions?: AutomationAction[];
}

export interface AutomationAction {
  id: string;
  automation_id: string;
  action_type: string;
  action_config: Json;
  sequence_order: number;
}

type AutomationActionInput = Pick<AutomationAction, "action_type" | "action_config">;

export function useAutomations() {
  return useQuery({
    queryKey: ["automations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("automations")
        .select(
          `
          *,
          actions:automation_actions(*)
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Automation[];
    },
  });
}

export function useCreateAutomation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      trigger_type: string;
      is_active: boolean;
      actions: AutomationActionInput[];
    }) => {
      const { actions, ...automationData } = payload;

      const { data: automation, error: autoError } = await supabase
        .from("automations")
        .insert([automationData])
        .select()
        .single();

      if (autoError) throw autoError;

      if (actions && actions.length > 0) {
        const actionsToInsert = actions.map((action, index) => ({
          action_type: action.action_type,
          action_config: action.action_config,
          automation_id: automation.id,
          sequence_order: index,
        }));

        const { error: actionsError } = await supabase
          .from("automation_actions")
          .insert(actionsToInsert);

        if (actionsError) throw actionsError;
      }

      return automation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automação criada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar automação: " + error.message);
    },
  });
}

export function useDeleteAutomation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("automations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automação removida!");
    },
  });
}
