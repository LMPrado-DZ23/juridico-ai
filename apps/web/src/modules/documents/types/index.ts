import { Database } from "@/integrations/supabase/types";
import { z } from "zod";

export type AppDocument = Database["public"]["Tables"]["documents"]["Row"] & {
  category?: { id: string; name: string } | null;
  client?: { id: string; name: string } | null;
  process?: { id: string; title: string; process_number: string | null } | null;
  contract?: { id: string; title: string } | null;
};

export type DocumentCategory = Database["public"]["Tables"]["document_categories"]["Row"];
export type DocumentVersion = Database["public"]["Tables"]["document_versions"]["Row"] & {
  created_by_user?: { full_name: string } | null;
};

export interface DocumentFilters {
  search?: string;
  category_id?: string;
  client_id?: string;
  process_id?: string;
  contract_id?: string;
  tags?: string[];
}

export interface DocumentUploadData {
  name: string;
  category_id?: string;
  client_id?: string;
  process_id?: string;
  contract_id?: string;
  description?: string;
  tags?: string[];
  file: File;
}

export const MultipartUploadCreateSchema = z.object({
  file_name: z.string().min(1).max(255),
  size_bytes: z.number().int().nonnegative(),
  total_parts: z.number().int().positive(),
});
