import { createFileRoute } from '@tanstack/react-router';
import { ContractDetailsPage } from '@/modules/contracts/pages/ContractDetailsPage';

export const Route = createFileRoute('/contratos/$contractId')({
  component: ContractDetailsPage,
});
