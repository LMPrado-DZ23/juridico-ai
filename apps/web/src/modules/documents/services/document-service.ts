import {
  AppDocument,
  DocumentCategory,
  DocumentFilters,
  DocumentUploadData,
  DocumentVersion,
} from "../types";

export const DOCUMENTS_UNAVAILABLE_MESSAGE =
  "A Central Documental está temporariamente indisponível: o contrato seguro de documentos ainda não foi disponibilizado.";

export class DocumentsUnavailableError extends Error {
  readonly type = "unavailable";

  constructor() {
    super(DOCUMENTS_UNAVAILABLE_MESSAGE);
    this.name = "DocumentsUnavailableError";
  }
}

function unavailable(): never {
  throw new DocumentsUnavailableError();
}

export const documentService = {
  listDocuments(_filters: DocumentFilters = {}): Promise<AppDocument[]> {
    return Promise.reject(unavailable());
  },

  getDocument(_id: string): Promise<AppDocument | null> {
    return Promise.reject(unavailable());
  },

  listCategories(): Promise<DocumentCategory[]> {
    return Promise.reject(unavailable());
  },

  getVersions(_documentId: string): Promise<DocumentVersion[]> {
    return Promise.reject(unavailable());
  },

  uploadDocument(_data: DocumentUploadData): Promise<AppDocument> {
    return Promise.reject(unavailable());
  },
};
