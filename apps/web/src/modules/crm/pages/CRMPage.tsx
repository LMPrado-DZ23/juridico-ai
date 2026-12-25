import { BriefcaseBusiness, Lock, ShieldCheck, Users } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CRMPage() {
  return (
    <PermissionGate
      permission="crm.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para CRM…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar o CRM.
        </div>
      }
    >
      <div className="mx-auto max-w-7xl space-y-7 p-8">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            <p className="text-sm font-medium text-muted-foreground">
              CRM / relacionamento protegido
            </p>
            <Badge variant="outline" className="gap-1.5">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Integração não homologada
            </Badge>
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">CRM Jurídico</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Organize relacionamentos do escritório com identidade, consentimento e contexto
              autorizados.
            </p>
          </div>
        </header>

        <Alert role="status">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>CRM indisponível neste ambiente</AlertTitle>
          <AlertDescription>
            Nenhum cliente, lead, contato, entidade legal, timeline, exportação ou ação de cadastro
            foi carregado. O CRM será habilitado somente com contrato FastAPI tenant-scoped,
            minimização de dados, autorização server-side e auditoria.
          </AlertDescription>
        </Alert>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                Identidade controlada
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              A empresa vem da identidade autenticada, nunca de um identificador enviado pela
              interface.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BriefcaseBusiness className="h-4 w-4 text-primary" aria-hidden="true" />
                Relacionamentos protegidos
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Contatos, documentos e vínculos só serão exibidos após autorização por tenant e por
              papel.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-primary" aria-hidden="true" />
                Ações sob revisão
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Criar, editar, excluir e exportar permanecem bloqueados até contrato e trilha de
              auditoria homologados.
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Estado do relacionamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Nenhum cliente, lead ou resultado de busca está disponível para exibição.</p>
            <p>
              A futura implementação deverá oferecer estados de carregamento, vazio, erro, sem
              permissão, sessão expirada, offline e sucesso, sem vazar dados entre tenants.
            </p>
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
