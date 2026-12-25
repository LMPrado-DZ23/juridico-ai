import { createFileRoute } from "@tanstack/react-router";
import { GoogleIntegrationsPage } from "@/modules/integrations/pages/GoogleIntegrationsPage";

export const Route = createFileRoute("/configuracoes/google-workspace/")({
  component: GoogleWorkspaceWrapper,
});

function GoogleWorkspaceWrapper() {
  return <GoogleIntegrationsPage />;
}
