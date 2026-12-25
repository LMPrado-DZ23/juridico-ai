import { createFileRoute } from "@tanstack/react-router";
import { Building2, Lock } from "lucide-react";
import { PermissionGate } from "../components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

export const Route = createFileRoute("/minha-empresa")({
  component: MyCompanyPage,
});

function CompanyUnavailable() {
  return (
    <div className="container mx-auto max-w-5xl space-y-6 py-8">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Conta / organização
        </p>
        <div className="flex items-center gap-3">
          <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Minha Empresa</h1>
        </div>
        <p className="text-muted-foreground">Dados institucionais do escritório.</p>
      </header>

      <Alert role="status" aria-live="polite">
        <Lock className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Dados da empresa indisponíveis neste ambiente</AlertTitle>
        <AlertDescription>
          A consulta e a alteração de dados institucionais aguardam um contrato FastAPI
          tenant-scoped. O tenant será derivado da identidade autenticada no servidor; nenhum
          identificador de empresa, dado legado ou sucesso presumido é exibido.
        </AlertDescription>
      </Alert>

      <Card className="rounded-md shadow-none">
        <CardHeader>
          <CardTitle>Administração protegida</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          A tela será habilitada somente com DTO mínimo, permissão específica de leitura e edição,
          validação de CNPJ, auditoria e testes de isolamento entre empresas.
          <p className="mt-2">Plano e assinatura indisponíveis. Status não verificado.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function MyCompanyPage() {
  return (
    <PermissionGate
      permission="settings.view"
      loadingFallback={
        <div className="container mx-auto py-8" role="status" aria-live="polite">
          Validando permissão para dados da empresa…
        </div>
      }
      fallback={
        <div className="container mx-auto py-8" role="alert">
          Você não possui permissão para acessar os dados da empresa.
        </div>
      }
    >
      <CompanyUnavailable />
    </PermissionGate>
  );
}
