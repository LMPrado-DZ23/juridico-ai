import { createFileRoute } from "@tanstack/react-router";
import LegalDraftsPage from "@/modules/legal-documents/pages/LegalDraftsPage";

export const Route = createFileRoute("/aprovacoes")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: AprovacoesPage,
});

function AprovacoesPage() {
  return <LegalDraftsPage initialTab="fila" />;
}
