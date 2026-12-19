import { createFileRoute } from "@tanstack/react-router";
import { DocumentsListPage } from "@/modules/documents/pages/DocumentsListPage";

export const Route = createFileRoute("/documentos/")({
  component: DocumentsListPage,
});
