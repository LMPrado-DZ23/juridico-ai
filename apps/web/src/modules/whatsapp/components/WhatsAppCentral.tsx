import { AlertTriangle, MessageSquare, ShieldOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WhatsAppCentral() {
  return (
    <div className="space-y-6" aria-labelledby="whatsapp-central-title">
      <Card className="border-amber-300/60 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-950/30">
        <CardHeader>
          <CardTitle id="whatsapp-central-title" className="flex items-center gap-2 text-lg">
            <ShieldOff className="size-5 text-amber-700" aria-hidden="true" />
            Operação WhatsApp indisponível
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-amber-950 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            O conector WhatsApp ainda não possui contrato operacional autorizado neste ambiente.
          </p>
          <p className="text-amber-900/80 dark:text-amber-100/80">
            Nenhuma instância, mensagem, template, token ou status de entrega é consultado ou
            simulado. O envio e o histórico serão liberados somente após a integração tenant-scoped
            ser homologada.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
          <MessageSquare className="size-10 text-muted-foreground/40" aria-hidden="true" />
          <p className="font-medium">
            A Central será habilitada quando o conector estiver disponível.
          </p>
          <p className="max-w-xl text-sm text-muted-foreground">
            Não há dados para exibir enquanto o servidor não fornecer um contrato de leitura,
            autorização e envio.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
