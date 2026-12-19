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
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <Building2 size={32} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Minha Empresa</h1>
          <p className="text-muted-foreground">Dados institucionais do escritório.</p>
        </div>
      </div>

      <Alert role="status" aria-live="polite">
        <Lock className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Dados da empresa indisponíveis neste ambiente</AlertTitle>
        <AlertDescription>
          A consulta e a alteração de dados institucionais aguardam um contrato FastAPI
          tenant-scoped. O tenant será derivado da identidade autenticada no servidor; nenhum
          identificador de empresa, dado legado ou sucesso presumido é exibido.
        </AlertDescription>
      </Alert>

      <Card>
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
