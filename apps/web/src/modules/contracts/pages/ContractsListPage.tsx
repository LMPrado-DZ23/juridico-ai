import { FileSignature, Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ContractsListPage() {
  return (
    <PermissionGate
      permission="contract.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para Contratos…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar Contratos.
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Administração / contratos
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Contratos</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Documentos contratuais e suas versões dentro do ambiente autorizado.
          </p>
        </div>
        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Contratos indisponíveis neste ambiente</AlertTitle>
          <AlertDescription>
            A API tenant-scoped de contratos e armazenamento privado ainda não está disponível.
            Nenhum contrato, cliente, processo, arquivo, status ou ação é consultado diretamente
            pelo navegador. Assinatura indisponível até existir contrato oficial.
          </AlertDescription>
        </Alert>
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5" aria-hidden="true" />
              Operações protegidas
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            A interface será habilitada somente com autorização server-side, tenant derivado da
            identidade, storage privado, DTOs versionados, auditoria, idempotência e estados
            completos de recuperação.
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
