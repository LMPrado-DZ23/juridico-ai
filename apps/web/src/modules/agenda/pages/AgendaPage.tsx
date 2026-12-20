import { CalendarDays, Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AgendaPage() {
  return (
    <PermissionGate
      permission="agenda.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para Agenda…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar a Agenda.
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Operação / agenda
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Agenda Jurídica</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Audiências, prazos e reuniões do escritório no ambiente autorizado.
          </p>
        </div>

        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Agenda indisponível neste ambiente</AlertTitle>
          <AlertDescription>
            Eventos, prazos, filtros e alterações aguardam contrato FastAPI/MCP tenant-scoped.
            Nenhum evento, cliente, processo, localização ou estatística é carregado diretamente
            pelo navegador.
          </AlertDescription>
        </Alert>

        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
              Calendário protegido
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            A agenda será habilitada com consultas limitadas por janela, paginação, autorização
            server-side, validação temporal, auditoria e suporte acessível a teclado.
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
