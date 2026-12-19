export type ExtractionType = "RG" | "CPF" | "CNH" | "Contract" | "Petition" | "Receipt" | "Other";
export type OCRStatus = "pending" | "processing" | "completed" | "failed";
export type SuggestionStatus = "pending" | "accepted" | "rejected";

export interface OCRProcessingLog {
  id: string;
  company_id: string;
  user_id: string;
  document_id?: string;
  status: OCRStatus;
  file_type?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentExtraction {
  id: string;
  company_id: string;
  document_id: string;
  extraction_type: ExtractionType;
  extracted_data: Record<string, unknown>;
  confidence_score?: number;
  is_validated: boolean;
  validated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface OCRSuggestion {
  id: string;
  company_id: string;
  extraction_id: string;
  target_entity: "client" | "process";
  suggested_data: Record<string, unknown>;
  status: SuggestionStatus;
  created_at: string;
}
