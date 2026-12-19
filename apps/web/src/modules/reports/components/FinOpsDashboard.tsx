import { DollarSign } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function FinOpsDashboard() {
  return (
    <div className="space-y-6 p-8" data-testid="finops-dashboard">
      <div className="flex items-center gap-3">
        <DollarSign className="h-8 w-8 text-primary" aria-hidden="true" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">FinOps Jurídico</h1>
          <p className="text-muted-foreground">
            Custos por caso e usuário retornados pelo serviço oficial do tenant autenticado.
          </p>
        </div>
      </div>

      <IntegrationUnavailableNotice>
        O painel de custos ainda depende de um contrato operacional tenant-scoped, incluindo
        medição, conciliação e limites de orçamento. Nenhuma tabela Supabase legada é consultada e
        nenhum valor estimado é apresentado como medição até que a API autorizada forneça dados
        verificáveis.
      </IntegrationUnavailableNotice>
    </div>
  );
}
