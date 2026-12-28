import {
  useWhatsAppInstances,
  useWhatsAppMessages,
  useWhatsAppTemplates,
} from "@/hooks/use-whatsapp";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Ban,
  Clock,
  FileText,
  LockKeyhole,
  MessageSquare,
  Settings,
} from "lucide-react";
import { WHATSAPP_UNAVAILABLE_MESSAGE } from "@/services/whatsapp/whatsapp-service";

export function WhatsAppCentral() {
  const instances = useWhatsAppInstances();
  const messages = useWhatsAppMessages();
  const templates = useWhatsAppTemplates();
  const queries = [instances, messages, templates];
  const firstError = queries.find((query) => query.error)?.error;
  const reason = firstError instanceof Error ? firstError.message : WHATSAPP_UNAVAILABLE_MESSAGE;

  return (
    <section className="space-y-6" aria-labelledby="whatsapp-central-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="whatsapp-central-title" className="text-2xl font-bold tracking-tight">
            Central WhatsApp
          </h2>
          <p className="text-muted-foreground">
            O conector permanece bloqueado até existir um contrato seguro e tenant-scoped.
          </p>
        </div>
        <Badge variant="outline" className="gap-2 border-amber-500/50 text-amber-700">
          <Ban className="size-3.5" aria-hidden="true" /> Indisponível
        </Badge>
      </div>

      <Alert
        role="alert"
        variant="default"
        className="border-amber-300/60 bg-amber-50 text-amber-950"
      >
        <AlertTriangle aria-hidden="true" />
        <AlertTitle>Integração WhatsApp indisponível</AlertTitle>
        <AlertDescription className="space-y-1">
          <p>{reason}</p>
          <p>Nenhuma instância, mensagem, template, configuração ou automação foi carregada.</p>
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <LockKeyhole className="size-4 text-primary" aria-hidden="true" />
              Instâncias
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <p className="text-sm text-muted-foreground">
              A identidade autenticada e a empresa devem ser resolvidas pelo servidor. A tela não
              pode listar instâncias sem esse contrato.
            </p>
            <Button variant="outline" disabled className="w-full" aria-disabled="true">
              <Settings className="mr-2 size-4" aria-hidden="true" />
              Configuração indisponível
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <MessageSquare className="size-4 text-primary" aria-hidden="true" />
              Envio de mensagens
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <p className="text-sm text-muted-foreground">
              O envio está bloqueado para impedir mensagens sem autorização, auditoria e
              idempotência verificáveis.
            </p>
            <Button disabled className="w-full" aria-disabled="true">
              Envio indisponível
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="size-4 text-primary" aria-hidden="true" />
              Histórico e automações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <p className="text-sm text-muted-foreground">
              Histórico, templates e automações só serão exibidos após contrato, permissão e
              isolamento por tenant comprovados.
            </p>
            <Button variant="outline" disabled className="w-full" aria-disabled="true">
              Automações indisponíveis
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-lg border border-dashed bg-muted/20 p-5 text-sm text-muted-foreground">
        <div className="flex items-start gap-3">
          <FileText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            O contrato backend deve definir, no mínimo, autenticação, autorização, tenant, status,
            templates, histórico, rate limit, idempotência, auditoria e tratamento de falhas antes
            de liberar esta central.
          </p>
        </div>
      </div>
    </section>
  );
}
