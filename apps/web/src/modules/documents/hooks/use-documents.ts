import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { documentService } from "../services/document-service";
import { DocumentFilters, DocumentUploadData } from "../types";
import { toast } from "sonner";

export function useDocuments(filters: DocumentFilters = {}, enabled = true) {
  return useQuery({
    queryKey: ["documents", filters],
    queryFn: () => documentService.listDocuments(filters),
    enabled,
    retry: false,
  });
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ["document", id],
    queryFn: () => documentService.getDocument(id),
    enabled: !!id,
    retry: false,
  });
}

export function useDocumentCategories() {
  return useQuery({
    queryKey: ["document-categories"],
    queryFn: () => documentService.listCategories(),
    retry: false,
  });
}

export function useDocumentVersions(documentId: string) {
  return useQuery({
    queryKey: ["document-versions", documentId],
    queryFn: () => documentService.getVersions(documentId),
    enabled: !!documentId,
    retry: false,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: DocumentUploadData) => documentService.uploadDocument(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Documento enviado com sucesso");
    },
    onError: (error: unknown) => {
      toast.error("Erro ao enviar documento", {
        description:
          error instanceof Error ? error.message : "Não foi possível enviar o documento.",
      });
    },
  });
}
