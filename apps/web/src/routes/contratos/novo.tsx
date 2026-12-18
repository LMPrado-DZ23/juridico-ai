import { createFileRoute } from '@tanstack/react-router';
import { ContractEditorPage } from '@/modules/contracts/pages/ContractEditorPage';

export const Route = createFileRoute('/contratos/novo')({
  component: ContractEditorPage,
});
