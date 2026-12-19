import { createFileRoute } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { McpCentralPage } from "@/modules/mcp/pages/McpCentralPage";

export const Route = createFileRoute("/e2e/mcp")({
  component: E2EMcpPage,
});

function E2EMcpPage() {
  if (import.meta.env.VITE_E2E_AUTHENTICATED !== "1") {
    return null;
  }
  return (
    <PermissionGate
      permission="settings.view"
      loadingFallback={
        <div className="mx-auto max-w-2xl p-6" role="status" aria-live="polite">
          Validando sessão e permissão da rota de teste…
        </div>
      }
      fallback={
        <div className="mx-auto max-w-2xl p-6" role="alert">
          A rota de teste MCP exige a permissão settings.view.
        </div>
      }
    >
      <McpCentralPage />
    </PermissionGate>
  );
}
