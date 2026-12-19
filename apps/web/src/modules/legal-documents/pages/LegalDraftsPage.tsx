import { FileText, Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LegalDraftsPage({
  initialTab: _initialTab = "pecas",
}: {
  initialTab?: "pecas" | "fila";
}) {
  return (
    <PermissionGate
      permission="draft.view"
      loadingFallback={
        <div className="py-8" role="status" aria-live="polite">
          Validando permissão para Minutas e Aprovações…
        </div>
      }
      fallback={
        <div className="py-8" role="alert">
          Você não possui permissão para acessar Minutas e Aprovações.
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Minutas e Aprovações</h1>
          <p className="text-muted-foreground">
            Minutas jurídicas, versões e fila de decisão humana.
          </p>
        </div>

        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Minutas e Aprovações indisponíveis neste ambiente</AlertTitle>
          <AlertDescription>
            A API tenant-scoped de minutas, versões, exportações e decisões humanas ainda não está
            disponível. Nenhuma minuta, fila, cliente, processo, conteúdo, versão ou decisão é
            consultada ou alterada diretamente pelo navegador.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" aria-hidden="true" />
              Operações protegidas
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            A interface será habilitada somente com contrato FastAPI/MCP versionado, autorização
            server-side por operação, isolamento entre empresas, controle de versão, idempotência,
            auditoria e estados completos de erro e recuperação.
          </CardContent>
        </Card>
      </div>
    </PermissionGate>
  );
}
