import { Activity } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function BetaUsageDashboard() {
  return (
    <div className="space-y-6 p-8" data-testid="beta-usage-dashboard">
      <div className="flex items-center gap-3">
        <Activity className="h-8 w-8 text-primary" aria-hidden="true" />
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Leitura do piloto</h1>
          <p className="text-muted-foreground">
            Uso e performance retornados pelo serviço oficial do tenant autenticado.
          </p>
        </div>
      </div>

      <IntegrationUnavailableNotice>
        A telemetria Beta ainda não possui contrato operacional autorizado. Ações, erros, latência e
        gráficos não serão exibidos enquanto a fonte Supabase legada não for substituída e validada;
        ausência de dados não será apresentada como zero ou como painel vazio.
      </IntegrationUnavailableNotice>
    </div>
  );
}
