import { FileSignature, Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ContractDetailsPage() {
  return (
    <PermissionGate
      permission="contract.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para o contrato…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar este contrato.
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Administração / contratos
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Detalhes do contrato</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Consulta protegida de documentos contratuais e versões autorizadas.
          </p>
        </div>
        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Detalhes indisponíveis neste ambiente</AlertTitle>
          <AlertDescription>
            A consulta do contrato e do arquivo privado aguarda API e Storage autorizados. Nenhum
            dado, URL, download, assinatura ou atualização é executado diretamente pelo navegador.
          </AlertDescription>
        </Alert>
        <div className="rounded-md border border-border p-6 text-sm text-muted-foreground">
          <FileSignature className="mb-3 h-5 w-5" aria-hidden="true" />A tela permanece bloqueada
          para evitar exposição ou mutação sem contrato verificável.
        </div>
      </div>
    </PermissionGate>
  );
}
