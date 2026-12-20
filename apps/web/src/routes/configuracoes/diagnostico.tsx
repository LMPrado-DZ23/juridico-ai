import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const DIAGNOSTIC_UNAVAILABLE_DETAILS =
  "Nenhum log, URL, identificador, metadata ou polling foi executado.";

export const Route = createFileRoute("/configuracoes/diagnostico")({
  component: DiagnosticPage,
});

function DiagnosticUnavailable() {
  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Administração / observabilidade
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Painel de Diagnóstico</h1>
      </header>
      <Alert role="status" aria-live="polite">
        <Lock className="h-4 w-4" />
        <AlertTitle>Diagnóstico indisponível neste ambiente</AlertTitle>
        <AlertDescription>
          Os eventos de autenticação não são carregados no navegador enquanto não existir um
          contrato backend tenant-scoped com autorização, minimização e redaction de dados.{" "}
          {DIAGNOSTIC_UNAVAILABLE_DETAILS}
        </AlertDescription>
      </Alert>
    </div>
  );
}

function DiagnosticPage() {
  return (
    <PermissionGate
      permission="settings.diagnostic"
      loadingFallback={
        <div className="space-y-6" role="status" aria-live="polite">
          Validando permissão do diagnóstico…
        </div>
      }
      fallback={
        <div className="space-y-6" role="alert">
          Você não possui permissão para acessar o diagnóstico.
        </div>
      }
    >
      <DiagnosticUnavailable />
    </PermissionGate>
  );
}
