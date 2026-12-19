import { supabase } from "@/integrations/supabase/client";
import { IntegrationDisabledError } from "@/components/feedback/IntegrationDisabledBanner";

export const coreService = {
  async generatePdf(
    templateId: string,
    variables: Record<string, any>,
    companyId: string,
    userId: string,
  ) {
    const { data, error } = await supabase.functions.invoke("legal-pdf-processor", {
      body: { templateId, variables, companyId, userId },
    });
    if (error) throw error;
    return data;
  },

  async generateEvidenceCertificate(docId: string, companyId: string, userId: string) {
    void docId;
    void companyId;
    void userId;
    throw new IntegrationDisabledError("Sign Engine");
  },

  async uploadToVault(file: File, companyId: string, userId: string) {
    const filePath = `${companyId}/${crypto.randomUUID()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from("vault").upload(filePath, file);
    if (uploadError) throw uploadError;
    const { data, error } = await supabase
      .from("documents" as any)
      .insert({
        company_id: companyId,
        user_id: userId,
        name: file.name,
        file_path: filePath,
        file_type: file.type,
        size_bytes: file.size,
        storage_provider: "supabase",
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async createSignatureRequest(docId: string, signers: any[], companyId: string) {
    void docId;
    void signers;
    void companyId;
    throw new IntegrationDisabledError("Sign Engine");
  },
};
