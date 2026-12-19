import { createFileRoute } from '@tanstack/react-router';
import ProjurisIntegrationPage from '@/modules/integrations/pages/ProjurisIntegration';
import { IntegrationDisabledBanner } from '@/components/feedback/IntegrationDisabledBanner';

export const Route = createFileRoute('/configuracoes/projuris-adv/')({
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
