import { supabase } from "@/integrations/supabase/client";
import { telemetryService } from "@/services/telemetry-service";
import { DocumentExtraction, OCRSuggestion, OCRProcessingLog } from "../types";

export const ocrService = {
  async getExtractions(documentId: string) {
    const { data, error } = await supabase
      .from('document_extractions')
      .select('*')
      .eq('document_id', documentId);
    if (error) throw error;
    return data as DocumentExtraction[];
  },

  async getSuggestions(extractionId: string) {
    const { data, error } = await supabase
      .from('ocr_suggestions')
      .select('*')
      .eq('extraction_id', extractionId);
    if (error) throw error;
    return data as OCRSuggestion[];
  },

  async validateExtraction(extractionId: string, userId: string) {
    const { data, error } = await supabase
      .from('document_extractions')
      .update({ 
        is_validated: true, 
        validated_by: userId,
        updated_at: new Date().toISOString()
      })
      .eq('id', extractionId)
      .select()
      .single();
    if (error) throw error;
    return data as DocumentExtraction;
  },

  async handleSuggestion(suggestionId: string, status: 'accepted' | 'rejected') {
    const { data, error } = await supabase
      .from('ocr_suggestions')
      .update({ status })
      .eq('id', suggestionId)
      .select()
      .single();
    if (error) throw error;
    return data as OCRSuggestion;
  },

  async startProcessing(documentId: string, companyId: string, userId: string) {
    const { data, error } = await supabase
      .from('ocr_processing_logs')
      .insert({
        company_id: companyId,
        user_id: userId,
        document_id: documentId,
        status: 'pending'
      })
      .select()
      .single();
    if (error) throw error;

    // Log FinOps for OCR
    telemetryService.logFinOps({
      provider: 'ocr',
      resource_type: 'page',
      quantity: 1,
      metadata: { 
        entity_type: 'document',
        entity_id: documentId 
      }
    });

    return data as OCRProcessingLog;
  }
};
