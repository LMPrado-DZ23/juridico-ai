import { Brain } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function SofiaMetricsDashboard() {
  return (
    <div className="space-y-6 p-8" data-testid="sofia-metrics-dashboard">
      <div className="flex items-center gap-3">
        <Brain className="h-8 w-8 text-primary" aria-hidden="true" />
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Telemetria da Sofia</h1>
          <p className="text-muted-foreground">
            Métricas de orquestração da Sofia retornadas pelo serviço autorizado.
          </p>
        </div>
      </div>

      <IntegrationUnavailableNotice>
        As métricas do gateway ainda dependem de contrato operacional tenant-scoped. O painel não
        declara gateway online, provedores ativos, disponibilidade ou latência sem telemetria
        validada; os logs Supabase legados permanecerão ocultos até a migração autorizada.
      </IntegrationUnavailableNotice>
    </div>
  );
}
