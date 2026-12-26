import { BarChart3 } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export const BiDashboardPage = () => {
  return (
    <div className="space-y-6 p-6" data-testid="bi-dashboard">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Governança / indicadores
        </p>
        <h1 className="flex items-center gap-2 font-serif text-2xl font-semibold tracking-tight">
          <BarChart3 className="h-8 w-8 text-primary" aria-hidden="true" />
          Indicadores do negócio
        </h1>
        <p className="text-muted-foreground">
          Indicadores de performance e relatórios do tenant autenticado.
        </p>
      </div>

      <IntegrationUnavailableNotice>
        O dashboard de BI está temporariamente indisponível porque os RPCs Supabase legados ainda
        não foram substituídos por um contrato FastAPI tenant-scoped autorizado. Os indicadores,
        gráficos e exportações permanecerão ocultos até que os dados sejam retornados e validados
        pelo serviço oficial; nenhuma ausência será convertida em zero.
      </IntegrationUnavailableNotice>
    </div>
  );
};
