import { createFileRoute } from '@tanstack/react-router';
import { McpCentralPage } from '@/modules/mcp/pages/McpCentralPage';

export const Route = createFileRoute('/configuracoes/mcp')({
  component: McpCentralPage,
});
