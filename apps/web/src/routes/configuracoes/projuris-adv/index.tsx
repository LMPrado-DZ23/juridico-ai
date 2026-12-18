import { createFileRoute } from '@tanstack/react-router';
import ProjurisIntegrationPage from '@/modules/integrations/pages/ProjurisIntegration';
import { IntegrationDisabledBanner } from '@/components/feedback/IntegrationDisabledBanner';
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/configuracoes/projuris-adv/')({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
  },
  component: ProjurisWrapper,
});

function ProjurisWrapper() {
  return (
    <div className="space-y-6">
      <IntegrationDisabledBanner integration="Projuris" />
      <ProjurisIntegrationPage />
    </div>
  );
}
