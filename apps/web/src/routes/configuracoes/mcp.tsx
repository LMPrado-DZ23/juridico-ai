import { createFileRoute } from "@tanstack/react-router";
import { McpCentralPage } from "@/modules/mcp/pages/McpCentralPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

export const Route = createFileRoute("/configuracoes/mcp")({
  component: McpRoutePage,
});

function McpRoutePage() {
  return (
    <PermissionGate
      permission="settings.view"
      loadingFallback={
        <div className="mx-auto max-w-2xl p-6" role="status" aria-live="polite">
          <h1 className="text-xl font-semibold">Validando sua sessão</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Carregando identidade e permissões antes de abrir a Central MCP…
          </p>
        </div>
      }
      fallback={
        <div className="mx-auto max-w-2xl p-6" role="alert">
          <h1 className="text-xl font-semibold">Sem permissão</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sua sessão não possui acesso à Central MCP.
          </p>
        </div>
      }
    >
      <McpCentralPage />
    </PermissionGate>
  );
}
