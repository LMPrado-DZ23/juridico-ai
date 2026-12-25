import { AlertTriangle, CreditCard, ShieldOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PricingPage() {
  return (
    <div className="space-y-6 py-8" aria-labelledby="billing-unavailable-title" role="status">
      <Card className="rounded-md border-amber-300/60 bg-amber-50/60 shadow-none dark:border-amber-500/40 dark:bg-amber-950/30">
        <CardHeader>
          <CardTitle id="billing-unavailable-title" className="flex items-center gap-2 text-lg">
            <ShieldOff className="size-5 text-amber-700" aria-hidden="true" />
            Planos e assinatura indisponíveis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-amber-950 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />O serviço de
            assinatura ainda não possui contrato operacional tenant-scoped autorizado neste
            ambiente.
          </p>
          <p className="text-amber-900/80 dark:text-amber-100/80">
            Nenhum plano, preço, benefício, assinatura atual, checkout, redirecionamento ou
            pagamento é consultado ou simulado.
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
          <CreditCard className="size-10 text-muted-foreground/40" aria-hidden="true" />
          <p className="font-medium">
            A contratação aparecerá quando o servidor fornecer o contrato autorizado.
          </p>
          <p className="max-w-xl text-sm text-muted-foreground">
            A liberação depende de catálogo server-side, autorização por tenant, confirmação de
            pagamento e retorno de checkout validado.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
