import { createFileRoute } from '@tanstack/react-router';
import LegalDraftsPage from '@/modules/legal-documents/pages/LegalDraftsPage';

export const Route = createFileRoute('/aprovacoes')({
  component: AprovacoesPage,
});

function AprovacoesPage() {
  return <LegalDraftsPage initialTab="fila" />;
}
