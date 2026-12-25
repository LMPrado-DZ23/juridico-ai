import { Lock, Workflow } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function WorkflowPage() {
  return (
    <PermissionGate
      permission="workflow.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para Workflow…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar Workflow.
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Operação / workflow
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Workflow &amp; Automação</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Fluxos de trabalho e automações jurídicas no ambiente autorizado.
          </p>
        </div>

        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Workflow indisponível neste ambiente</AlertTitle>
          <AlertDescription>
            Fluxos, automações, checklists e mudança de estágio aguardam contrato FastAPI/MCP
            tenant-scoped. Nenhum registro, estágio, responsável, contador ou ação é consultado
            diretamente pelo navegador.
          </AlertDescription>
        </Alert>

        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Workflow className="h-5 w-5" aria-hidden="true" />
              Operações protegidas
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            A interface será habilitada somente com modelo canônico de workflow/checklist,
            autorização por operação, isolamento entre empresas, idempotência, auditoria e estados
            completos de erro e recuperação.
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
