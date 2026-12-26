import { DollarSign } from "lucide-react";

import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function FinOpsDashboard() {
  return (
    <div className="space-y-6 p-8" data-testid="finops-dashboard">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Relatórios / governança
        </p>
        <div className="flex items-center gap-3">
          <DollarSign className="h-5 w-5 text-primary" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold tracking-tight">FinOps Jurídico</h1>
        </div>
        <p className="text-muted-foreground">
          Custos por caso e usuário retornados pelo serviço oficial do tenant autenticado.
        </p>
      </header>

      <IntegrationUnavailableNotice>
        O painel de custos ainda depende de um contrato operacional tenant-scoped, incluindo
        medição, conciliação e limites de orçamento. Nenhuma tabela Supabase legada é consultada e
        nenhum valor estimado é apresentado como medição até que a API autorizada forneça dados
        verificáveis.
      </IntegrationUnavailableNotice>
    </div>
  );
}
