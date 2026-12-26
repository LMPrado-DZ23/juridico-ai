import { Lock, PenTool } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SignaturesListPage() {
  return (
    <PermissionGate
      permission="contract.approve"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para a fila de assinaturas…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar a fila de assinaturas.
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Operação / assinatura
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Assinaturas Digitais</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Fila de aprovação e evidências de assinatura dos documentos.
          </p>
        </div>

        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Sign Engine indisponível neste ambiente</AlertTitle>
          <AlertDescription>
            A fila permanece bloqueada até existir contrato backend tenant-scoped com versão
            imutável, hash canônico, MFA, idempotência, reconciliação, auditoria e autorização
            server-side. Nenhum status, signatário, provedor, URL ou ação de assinatura é obtido
            diretamente pelo navegador.
          </AlertDescription>
        </Alert>

        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PenTool className="h-5 w-5" aria-hidden="true" />
              Operações protegidas
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Solicitar, reenviar, atualizar, cancelar e aprovar assinaturas serão habilitados somente
            por comandos autorizados, idempotentes e rastreáveis. Enquanto isso, não há dados de
            assinatura disponíveis para exibição.
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
