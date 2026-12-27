import { FileCheck2, FileText, Lock, WifiOff } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { DraftVersionEditor } from "../components/DraftVersionEditor";
import { DraftWorkspaceRoute } from "../components/DraftWorkspaceRoute";
import { DRAFT_WORKSPACE_CONTRACT_VERIFIED } from "../services/draftWorkspaceService";
import { ApprovalQueueView } from "../components/ApprovalQueueView";
import { useAuth } from "@/hooks/use-auth";
import type { ComponentProps } from "react";

// A rota de fila ainda nao existe no FastAPI desta versao.
const APPROVAL_QUEUE_CONTRACT_VERIFIED = false;

export default function LegalDraftsPage({
  initialTab = "pecas",
  editor,
}: {
  initialTab?: "pecas" | "fila";
  /** Dados e operação fornecidos por um consumidor autenticado com contrato validado. */
  editor?: ComponentProps<typeof DraftVersionEditor> & { draftId: string };
}) {
  const online = useOnlineStatus();
  const { user, profile, loading, hasProfileError, permissions, isAdmin } = useAuth();
  const isQueue = initialTab === "fila";
  const surface = isQueue ? "Fila de aprovação" : "Minutas jurídicas";

  if (isQueue && user && (hasProfileError || (!loading && !profile?.company_id))) {
    return (
      <div role="alert">
        <p>Não foi possível validar seu perfil e suas permissões para consultar a fila.</p>
        <button
          type="button"
          className="underline focus-visible:outline-2"
          onClick={() => window.location.reload()}
        >
          Recarregar perfil
        </button>
      </div>
    );
  }

  return (
    <PermissionGate
      permission="draft.view"
      requireAuthenticated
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
        <header className="space-y-2 border-b border-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Documentos / revisão humana
          </p>
          <div className="flex items-start gap-3">
            <div className="mt-1 rounded-md border border-primary/15 bg-primary/5 p-2 text-primary">
              {isQueue ? (
                <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <FileText className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="font-serif text-3xl font-semibold tracking-tight">{surface}</h1>
              <p className="text-muted-foreground">
                {isQueue
                  ? "Decisões humanas sobre versões que ainda precisam de contrato autorizado."
                  : "Preparação de minutas jurídicas, versões e validação antes da revisão humana."}
              </p>
            </div>
          </div>
        </header>

        {isQueue &&
        APPROVAL_QUEUE_CONTRACT_VERIFIED &&
        user &&
        profile?.company_id &&
        profile.id === user.id ? (
          <ApprovalQueueView userId={user?.id ?? ""} companyId={profile?.company_id ?? ""} />
        ) : !isQueue &&
          DRAFT_WORKSPACE_CONTRACT_VERIFIED &&
          user &&
          profile?.company_id &&
          profile.id === user.id ? (
          <DraftWorkspaceRoute
            key={user.id + ":" + profile.company_id}
            userId={user.id}
            companyId={profile.company_id}
            canCreate={isAdmin || permissions.includes("draft.create")}
            canEdit={isAdmin || permissions.includes("draft.edit")}
          />
        ) : !isQueue && editor ? (
          <>
            {!online && (
              <Alert role="status">
                <AlertTitle>Sem conexão</AlertTitle>
              </Alert>
            )}
            <DraftVersionEditor
              key={`${editor.draftId}:${editor.version}`}
              {...editor}
              canEdit={online && editor.canEdit}
            />
          </>
        ) : (
          <>
            <Alert role="status" aria-live="polite" variant={online ? "default" : "destructive"}>
              {online ? (
                <Lock className="h-4 w-4" aria-hidden="true" />
              ) : (
                <WifiOff className="h-4 w-4" aria-hidden="true" />
              )}
              <AlertTitle>
                {online
                  ? `Minutas e Aprovações indisponíveis neste ambiente · ${surface}`
                  : `Minutas e Aprovações indisponíveis offline · ${surface}`}
              </AlertTitle>
              <AlertDescription>
                {online
                  ? "A API tenant-scoped de minutas, versões, exportações e decisões humanas ainda não está disponível."
                  : "A conexão está indisponível. Nenhuma consulta ou ação de aprovação será iniciada."}{" "}
                Nenhuma minuta, fila, cliente, processo, conteúdo, versão ou decisão é consultada ou
                alterada diretamente pelo navegador.
              </AlertDescription>
            </Alert>

            <Card
              aria-labelledby="draft-completeness-title"
              className="border-amber-500/30 bg-amber-500/5"
            >
              <CardHeader>
                <CardTitle id="draft-completeness-title" className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-amber-700 dark:text-amber-300" aria-hidden="true" />
                  Portão de completude dos autos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>
                  A completude ainda não foi verificada pelo servidor. Enquanto o contrato não
                  devolver os contadores separados de arquivos e páginas, esta superfície permanece
                  bloqueada.
                </p>
                <p className="font-medium text-foreground">
                  Nenhuma minuta final, aprovação ou exportação pode ser liberada pela interface.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-md border-primary/10 shadow-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isQueue ? (
                    <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  )}
                  {isQueue ? "Critérios da fila" : "Preparação protegida"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  A interface será habilitada somente com contrato FastAPI/MCP versionado,
                  autorização server-side por operação, isolamento entre empresas, controle de
                  versão, idempotência, auditoria e estados completos de erro e recuperação.
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  {isQueue ? (
                    <>
                      <li>Versão exata e hash canônico devolvidos pelo serviço autorizado.</li>
                      <li>Alçada, identidade, MFA e política aplicáveis à decisão.</li>
                      <li>Manifesto e trilha de auditoria antes de qualquer liberação.</li>
                    </>
                  ) : (
                    <>
                      <li>Fontes e citações verificadas antes da revisão.</li>
                      <li>Histórico de versões sem edição silenciosa no navegador.</li>
                      <li>Aprovação humana separada da geração assistida.</li>
                    </>
                  )}
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </PermissionGate>
  );
}
