import { supabase } from "@/integrations/supabase/client";
import { KnowledgeDocument, KnowledgeFilters, KnowledgeUploadData } from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("KnowledgeService");

export const knowledgeService = {
  async listDocuments(filters: KnowledgeFilters = {}): Promise<KnowledgeDocument[]> {
    try {
      let query = supabase.from("knowledge_documents").select("*").is("deleted_at", null);

      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      if (filters.category) query = query.eq("category", filters.category);
      if (filters.status) query = query.eq("status", filters.status);

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      return data as unknown as KnowledgeDocument[];
    } catch (err) {
      logger.error("Error listing knowledge documents", { error: err, filters });
      throw err;
    }
  },

  async uploadDocument(data: KnowledgeUploadData): Promise<KnowledgeDocument> {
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

    const company_id = profile.company_id;
    const fileExt = data.file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `knowledge/${company_id}/${fileName}`;

    // 1. Upload to Storage (reutilizando bucket de documentos ou criando específico se necessário,
    // mas por simplicidade usaremos o 'documents' configurado anteriormente)
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(filePath, data.file);

    if (uploadError) throw uploadError;

    // 2. Create Knowledge Document record
    const { data: doc, error: docError } = await supabase
      .from("knowledge_documents")
      .insert({
        company_id,
        title: data.title,
        category: data.category,
        file_path: filePath,
        file_type: data.file.type,
        file_size: data.file.size,
        description: data.description,
        tags: data.tags,
        status: "pending",
      })
      .select()
      .single();

    if (docError) throw docError;

    return doc as unknown as KnowledgeDocument;
  },

  async getDocument(id: string): Promise<KnowledgeDocument | null> {
    const { data, error } = await supabase
      .from("knowledge_documents")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as unknown as KnowledgeDocument;
  },
};
