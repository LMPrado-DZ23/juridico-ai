import { BriefcaseBusiness, ChevronLeft, Lock, ShieldCheck } from "lucide-react";
import { Link, useParams } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ClientDetailsPage() {
  const { clientId } = useParams({ from: "/crm/$clientId" });

  return (
    <PermissionGate
      permission="crm.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para o detalhe do CRM…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar este relacionamento.
        </div>
      }
    >
      <div className="mx-auto max-w-5xl space-y-7 p-8">
        <div>
          <Button variant="ghost" asChild className="-ml-3 mb-4">
            <Link to="/crm">
              <ChevronLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Voltar ao CRM
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <BriefcaseBusiness className="h-5 w-5 text-primary" aria-hidden="true" />
            <p className="text-sm font-medium text-muted-foreground">CRM / detalhe protegido</p>
            <Badge variant="outline">ID solicitado: {clientId}</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Detalhe do relacionamento</h1>
        </div>

        <Alert role="status">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Detalhe de cliente indisponível neste ambiente</AlertTitle>
          <AlertDescription>
            O identificador da rota não foi usado para consultar ou inferir dados. Cliente,
            contatos, documentação, histórico, processos e contratos só serão carregados após
            autorização FastAPI tenant-scoped e validação de escopo no servidor.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
              Fronteira de privacidade
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Nenhum dado pessoal, entidade legal, timeline ou vínculo foi carregado.</p>
            <p>
              A futura tela deverá validar tenant, papel, finalidade, retenção e trilha de auditoria
              antes de exibir qualquer informação sensível.
            </p>
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
