import { createFileRoute } from "@tanstack/react-router";
import { Lock, Shield } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/configuracoes/master")({
  component: CoreMasterDashboard,
});

function MasterUnavailable() {
  return (
    <div className="container mx-auto space-y-6 py-6">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Administração / plataforma
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Core Engine DZ23</h1>
        <p className="text-muted-foreground">
          Administração dos módulos proprietários de infraestrutura jurídica.
        </p>
      </header>

      <Alert role="status" aria-live="polite">
        <Lock className="h-4 w-4" />
        <AlertTitle>Core Engine indisponível neste ambiente</AlertTitle>
        <AlertDescription>
          Vault, Sign Engine, Workflow Engine, auditoria e gerenciamento de chaves não possuem
          contrato backend autorizado para esta sessão. Nenhum status operacional, métrica, segredo
          ou ação administrativa é exibido pelo navegador.
        </AlertDescription>
      </Alert>

      <Card className="rounded-md shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" aria-hidden="true" />
            Módulos aguardando contrato verificável
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Cada módulo será habilitado somente após autorização server-side, escopo tenant/platform
          definido, resposta tipada, estado de saúde verificável e trilha de auditoria adequada.
        </CardContent>
      </Card>
    </div>
  );
}

function CoreMasterDashboard() {
  return (
    <PermissionGate
      permission="master.view"
      loadingFallback={
        <div className="container mx-auto py-6" role="status" aria-live="polite">
          Validando permissão de administração do Core Engine…
        </div>
      }
      fallback={
        <div className="container mx-auto py-6" role="alert">
          Você não possui permissão para acessar a administração do Core Engine.
        </div>
      }
    >
      <MasterUnavailable />
    </PermissionGate>
  );
}
