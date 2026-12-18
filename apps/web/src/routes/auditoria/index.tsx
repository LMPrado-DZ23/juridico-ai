import { createFileRoute } from '@tanstack/react-router';
import { AuditPage } from '@/modules/audit/pages/AuditPage';

export const Route = createFileRoute('/auditoria/')({
  component: AuditPage,
});
