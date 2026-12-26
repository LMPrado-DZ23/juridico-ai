import { FileSignature, Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { IntegrationUnavailableNotice } from "@/modules/integrations/components/IntegrationUnavailableNotice";

export function ContractEditorPage() {
  return (
    <PermissionGate
      permission="contract.create"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para criar contrato…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para criar contratos.
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Administração / contratos
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Novo contrato</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Criação de documentos contratuais no ambiente autorizado.
          </p>
        </div>
        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Criação de contratos indisponível neste ambiente</AlertTitle>
          <AlertDescription>
            O editor aguarda contrato backend tenant-scoped e não aceita conteúdo, cliente, processo
            ou template pelo navegador. Nenhum contrato foi salvo.
          </AlertDescription>
        </Alert>
        <IntegrationUnavailableNotice>
          A integração de contratos e assinatura está indisponível até existir serviço oficial.
        </IntegrationUnavailableNotice>
        <div className="rounded-md border border-border p-6 text-sm text-muted-foreground">
          <FileSignature className="mb-3 h-5 w-5" aria-hidden="true" />
          Salvar, editar e publicar permanecem bloqueados até a API oficial existir.
        </div>
      </div>
    </PermissionGate>
  );
}
