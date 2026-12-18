import { createFileRoute } from '@tanstack/react-router';
import { GoogleIntegrationsPage } from '@/modules/integrations/pages/GoogleIntegrationsPage';
import { IntegrationDisabledBanner } from '@/components/feedback/IntegrationDisabledBanner';
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/configuracoes/google-workspace/')({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
  },
  component: GoogleWorkspaceWrapper,
});

function GoogleWorkspaceWrapper() {
  return (
    <div className="space-y-6">
      <IntegrationDisabledBanner integration="Google Workspace" />
      <GoogleIntegrationsPage />
    </div>
  );
}
