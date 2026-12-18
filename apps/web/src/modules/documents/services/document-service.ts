import { supabase } from "@/integrations/supabase/client";
import { AppDocument, DocumentCategory, DocumentVersion, DocumentFilters, DocumentUploadData } from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("DocumentService");

export const documentService = {
  async listDocuments(filters: DocumentFilters = {}): Promise<AppDocument[]> {
    try {
      let query = supabase
        .from('documents')
        .select(`
          *,
          category:document_categories(id, name),
          client:clients(id, name),
          process:processes(id, title, process_number),
          contract:contracts(id, title)
        `)
        .is('deleted_at', null);

      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      if (filters.category_id) query = query.eq('category_id', filters.category_id);
      if (filters.client_id) query = query.eq('client_id', filters.client_id);
      if (filters.process_id) query = query.eq('process_id', filters.process_id);
      if (filters.contract_id) query = query.eq('contract_id', filters.contract_id);

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data as unknown as AppDocument[];
    } catch (err) {
      logger.error("Error listing documents", { error: err, filters });
      throw err;
    }
  },

  async getDocument(id: string): Promise<AppDocument | null> {
    const { data, error } = await supabase
      .from('documents')
      .select(`
        *,
        category:document_categories(id, name),
        client:clients(id, name),
        process:processes(id, title, process_number),
        contract:contracts(id, title)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as unknown as AppDocument;
  },

  async listCategories(): Promise<DocumentCategory[]> {
    const { data, error } = await supabase
      .from('document_categories')
      .select('*')
      .order('name');
    
    if (error) throw error;
    return data;
  },

  async getVersions(documentId: string): Promise<DocumentVersion[]> {
    const { data, error } = await supabase
      .from('document_versions')
      .select(`
        *,
        created_by_user:users(full_name)
      `)
      .eq('document_id', documentId)
      .order('version', { ascending: false });
    
    if (error) throw error;
    return data as unknown as DocumentVersion[];
  },

  async uploadDocument(data: DocumentUploadData): Promise<AppDocument> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (!profile) throw new Error("Company profile not found");

    const company_id = profile.company_id;
    const fileExt = data.file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${company_id}/${fileName}`;

    // 1. Upload to Storage
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, data.file);

    if (uploadError) throw uploadError;

    // 2. Create Document record
    const { data: document, error: docError } = await supabase
      .from('documents')
      .insert({
        company_id,
        name: data.name,
        file_path: filePath,
        file_type: data.file.type,
        file_size: data.file.size,
        category_id: data.category_id,
        client_id: data.client_id,
        process_id: data.process_id,
        contract_id: data.contract_id,
        description: data.description,
        tags: data.tags,
        version: 1
      })
      .select()
      .single();

    if (docError) throw docError;

    // 3. Create Version 1 record
    const { error: verError } = await supabase
      .from('document_versions')
      .insert({
        company_id,
        document_id: document.id,
        version: 1,
        file_path: filePath,
        file_size: data.file.size,
        created_by: user.id
      });

    if (verError) throw verError;

    return document as unknown as AppDocument;
  },

  async getDownloadUrl(filePath: string) {
    const { data, error } = await supabase.storage
      .from('documents')
      .createSignedUrl(filePath, 3600); // 1 hour

    if (error) throw error;
    return data.signedUrl;
  }
};
