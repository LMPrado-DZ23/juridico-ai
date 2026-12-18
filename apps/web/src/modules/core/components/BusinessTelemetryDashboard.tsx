import { BarChart3 } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function BusinessTelemetryDashboard() {
  return (
    <div className="space-y-8 p-8" data-testid="business-telemetry-dashboard">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-3xl font-black tracking-tight">
          <BarChart3 className="h-8 w-8 text-primary" aria-hidden="true" />
          Telemetria de Negócio &amp; Growth
        </h1>
        <p className="text-muted-foreground">
          Monitoramento de funil, MRR e unit economics por dados autorizados do tenant.
        </p>
      </div>

      <IntegrationUnavailableNotice>
        A telemetria de negócio ainda não possui um contrato operacional para este tenant. Funil,
        receita recorrente, retenção e métricas de aquisição permanecerão ocultos até que a API
        autorizada forneça dados verificáveis; nenhum gráfico demonstrativo será apresentado como
        telemetria ao vivo.
      </IntegrationUnavailableNotice>
    </div>
  );
}
