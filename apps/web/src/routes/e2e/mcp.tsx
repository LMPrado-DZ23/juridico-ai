import { createFileRoute } from "@tanstack/react-router";
import { McpCentralPage } from "@/modules/mcp/pages/McpCentralPage";

export const Route = createFileRoute("/e2e/mcp")({
  component: E2EMcpPage,
});

function E2EMcpPage() {
  if (import.meta.env.VITE_E2E_AUTHENTICATED !== "1") {
    return null;
  }
  return <McpCentralPage />;
}
