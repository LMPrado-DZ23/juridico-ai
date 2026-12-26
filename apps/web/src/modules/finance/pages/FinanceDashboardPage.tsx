import { AlertTriangle, ShieldOff, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FinanceDashboardPage() {
  return (
    <div className="space-y-6" aria-labelledby="finance-unavailable-title">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Administração / financeiro
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Financeiro</h1>
      </div>
      <Card className="rounded-md border-amber-300/60 bg-amber-50/60 shadow-none dark:border-amber-500/40 dark:bg-amber-950/30">
        <CardHeader>
          <CardTitle id="finance-unavailable-title" className="flex items-center gap-2 text-lg">
            <ShieldOff className="size-5 text-amber-700" aria-hidden="true" />
            Financeiro indisponível
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-amber-950 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />O módulo ainda
            não possui contrato operacional tenant-scoped autorizado neste ambiente.
          </p>
          <p className="text-amber-900/80 dark:text-amber-100/80">
            Nenhum saldo, transação, exportação, lançamento, edição, exclusão ou confirmação de
            pagamento é consultado ou simulado.
          </p>
        </CardContent>
      </Card>
      <Card className="rounded-md shadow-none">
        <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
          <Wallet className="size-10 text-muted-foreground/40" aria-hidden="true" />
          <p className="font-medium">
            Os dados financeiros aparecerão quando o servidor fornecer o contrato autorizado.
          </p>
          <p className="max-w-xl text-sm text-muted-foreground">
            A liberação depende de autorização no servidor, isolamento por tenant, auditoria e
            testes de integridade financeira.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
