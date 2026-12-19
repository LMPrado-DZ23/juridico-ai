import { createFileRoute } from "@tanstack/react-router";
import LegalDraftsPage from "@/modules/legal-documents/pages/LegalDraftsPage";

export const Route = createFileRoute("/pecas-juridicas/")({
  component: LegalDraftsPage,
});
