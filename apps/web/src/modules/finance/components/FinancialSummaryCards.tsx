import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function FinancialSummaryCards() {
  return (
    <IntegrationUnavailableNotice>
      Os indicadores financeiros não estão disponíveis neste ambiente. Nenhum saldo, receita,
      honorário ou inadimplência é inferido como zero sem resposta autorizada do serviço.
    </IntegrationUnavailableNotice>
  );
}
