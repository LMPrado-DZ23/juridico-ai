import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpCircle, Wallet, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { useFinancialSummary } from "../hooks/use-finance";
import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function FinancialSummaryCards() {
  const { data: summary, isLoading } = useFinancialSummary();

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-muted rounded-xl" />
        ))}
      </div>
    );
  }

  if (!summary) {
    return (
      <IntegrationUnavailableNotice>
        Os indicadores financeiros não estão disponíveis neste ambiente. Nenhum saldo, receita,
        honorário ou inadimplência é inferido como zero sem resposta autorizada do serviço.
      </IntegrationUnavailableNotice>
    );
  }

  const totals = summary;

  const formatBRL = (val: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-border bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Saldo Atual
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBRL(totals.saldo_atual)}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Total em todas as contas</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Receita Mensal
            </CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatBRL(totals.receita_mensal)}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">Recebido este mês</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Honorários Pendentes
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {formatBRL(totals.honorarios_pendentes)}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">Aguardando pagamento</p>
          </CardContent>
        </Card>

        <Card className="border-red-100 bg-red-50/50 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-red-800 uppercase tracking-wider">
              Inadimplência
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatBRL(totals.inadimplencia)}</div>
            <p className="text-[10px] text-red-700/70 mt-1">Honorários vencidos</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Honorários Recebidos (Total)
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent className="flex items-baseline gap-4">
            <div className="text-3xl font-bold text-green-600">
              {formatBRL(totals.honorarios_recebidos)}
            </div>
            <div className="text-sm text-muted-foreground">Total histórico da empresa</div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Receita Anual
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="flex items-baseline gap-4">
            <div className="text-3xl font-bold text-primary">{formatBRL(totals.receita_anual)}</div>
            <div className="text-sm text-muted-foreground">Recebido no ano corrente</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
