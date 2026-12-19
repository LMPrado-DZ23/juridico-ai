import { supabase } from "@/integrations/supabase/client";

export const vaultService = {
  async listDocuments(companyId: string) {
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("company_id", companyId)
      .is("deleted_at", null);
    if (error) throw error;
    return data;
  },

  async uploadToVault(file: File, companyId: string, userId: string) {
    void userId;
    const filePath = `${companyId}/${crypto.randomUUID()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from("vault").upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data, error } = await supabase
      .from("documents")
      .insert({
        company_id: companyId,
        name: file.name,
        file_path: filePath,
        file_type: file.type,
        file_size: file.size,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
