import { BarChart3 } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function ExecutiveDashboard() {
  return (
    <div className="space-y-8 p-6" data-testid="executive-dashboard">
      <div className="flex flex-col gap-2">
        <h1 className="flex items-center gap-2 font-serif text-2xl font-semibold tracking-tight">
          <BarChart3 className="h-8 w-8 text-primary" aria-hidden="true" />
          Leitura executiva
        </h1>
        <p className="text-muted-foreground">
          Visão holística de performance, conformidade e receita.
        </p>
      </div>

      <IntegrationUnavailableNotice>
        Os indicadores executivos ainda não possuem um contrato de dados operacional para este
        tenant. Os valores permanecerão ocultos até que a API autorizada forneça métricas
        verificáveis; nenhuma métrica demonstrativa será apresentada como resultado real.
      </IntegrationUnavailableNotice>
    </div>
  );
}
