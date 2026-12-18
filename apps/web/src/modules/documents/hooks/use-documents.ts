import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentService } from "../services/document-service";
import { DocumentFilters, DocumentUploadData } from "../types";
import { toast } from "sonner";

export function useDocuments(filters: DocumentFilters = {}) {
  return useQuery({
    queryKey: ['documents', filters],
    queryFn: () => documentService.listDocuments(filters),
  });
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ['document', id],
    queryFn: () => documentService.getDocument(id),
    enabled: !!id,
  });
}

export function useDocumentCategories() {
  return useQuery({
    queryKey: ['document-categories'],
    queryFn: () => documentService.listCategories(),
  });
}

export function useDocumentVersions(documentId: string) {
  return useQuery({
    queryKey: ['document-versions', documentId],
    queryFn: () => documentService.getVersions(documentId),
    enabled: !!documentId,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: DocumentUploadData) => documentService.uploadDocument(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success("Documento enviado com sucesso");
    },
    onError: (error: any) => {
      toast.error("Erro ao enviar documento", { description: error.message });
    }
  });
}

export function useDownloadDocument() {
  return useMutation({
    mutationFn: (filePath: string) => documentService.getDownloadUrl(filePath),
    onSuccess: (url) => {
      window.open(url, '_blank');
    },
    onError: (error: any) => {
      toast.error("Erro ao gerar link de download", { description: error.message });
    }
  });
}
