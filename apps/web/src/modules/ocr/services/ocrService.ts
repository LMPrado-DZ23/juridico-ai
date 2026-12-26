import { DocumentExtraction, OCRProcessingLog, OCRSuggestion } from "../types";

export const OCR_UNAVAILABLE_MESSAGE =
  "OCR indisponível: o serviço ainda não possui contrato operacional autorizado neste ambiente.";

export class OCRUnavailableError extends Error {
  constructor() {
    super(OCR_UNAVAILABLE_MESSAGE);
    this.name = "OCRUnavailableError";
  }
}

const unavailable = async (): Promise<never> => {
  throw new OCRUnavailableError();
};

export const ocrService = {
  getExtractions: (_documentId: string): Promise<DocumentExtraction[]> => unavailable(),
  getSuggestions: (_extractionId: string): Promise<OCRSuggestion[]> => unavailable(),
  validateExtraction: (_extractionId: string, _userId: string): Promise<DocumentExtraction> =>
    unavailable(),
  handleSuggestion: (
    _suggestionId: string,
    _status: "accepted" | "rejected",
  ): Promise<OCRSuggestion> => unavailable(),
  startProcessing: (
    _documentId: string,
    _companyId: string,
    _userId: string,
  ): Promise<OCRProcessingLog> => unavailable(),
};
