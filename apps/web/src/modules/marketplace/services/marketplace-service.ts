import { supabase } from "@/integrations/supabase/client";

export const marketplaceService = {
  async listTemplates() {
    const { data, error } = await supabase
      .from("marketplace_templates" as any)
      .select("*")
      .eq("is_active", true);
    if (error) throw error;
    return data;
  },
};
