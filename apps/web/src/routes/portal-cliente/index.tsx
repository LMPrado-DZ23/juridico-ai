import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { PortalQueryError, PortalSessionState } from "@/modules/crm/components/PortalContractState";
import { PortalLoadingState } from "@/modules/crm/components/PortalLoadingState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import { usePortalData } from "@/modules/crm/hooks/use-portal";
import { usePortalProcesses } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/")({
  component: PortalDashboard,
});

function PortalDashboard() {
  return (
    <PortalRouteGuard>
      <PortalDashboardContent />
    </PortalRouteGuard>
  );
}

function PortalDashboardContent() {
  const { loading, isAuthenticated } = useAuth();
  const summary = usePortalData();
  const processes = usePortalProcesses();

  if (loading || !isAuthenticated) {
    return (
      <section className="space-y-6" aria-labelledby="portal-dashboard-title">
        <PortalSessionState loading={loading} isAuthenticated={isAuthenticated} />
      </section>
    );
  }

  if (summary.isPending) {
    return (
      <PortalLoadingState label="Carregando resumo do Portal do cliente">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-5 w-[28rem] max-w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </PortalLoadingState>
    );
  }

  if (summary.isError) {
    return (
      <section className="space-y-6" aria-labelledby="portal-dashboard-title">
        <PortalQueryError error={summary.error} onRetry={() => void summary.refetch()} />
      </section>
    );
  }

  const processCount = summary.data.counts.processes;
  const processPreview = processes.data?.items.slice(0, 5) ?? [];
  const isIncomplete = processes.data ? processes.data.total > processes.data.items.length : false;

  return (
    <section className="space-y-6" aria-labelledby="portal-dashboard-title">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Portal do cliente / visão autorizada
        </p>
        <h1 id="portal-dashboard-title" className="text-3xl font-semibold tracking-tight">
          Olá, {summary.data.context.display_name}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Acompanhe os processos vinculados à sua identidade autenticada.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2" aria-label="Resumo do Portal">
        <div className="rounded-md border border-border bg-card p-5 shadow-none">
          <p className="text-sm text-muted-foreground">Processos vinculados</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{processCount}</p>
        </div>
        <div className="rounded-md border border-border bg-card p-5 shadow-none">
          <p className="text-sm text-muted-foreground">Escopo da consulta</p>
          <p className="mt-2 text-sm font-medium">Definido pela sessão autenticada</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Nenhum cliente é escolhido no navegador.
          </p>
        </div>
      </div>

      <div className="rounded-md border border-border bg-card shadow-none">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold">Processos recentes</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Visualização dos processos retornados pela API Portal.
          </p>
        </div>
        {processes.isPending && <Skeleton className="m-5 h-24" />}
        {processes.isError && (
          <div className="p-5">
            <PortalQueryError error={processes.error} onRetry={() => void processes.refetch()} />
          </div>
        )}
        {processes.data && processPreview.length === 0 && (
          <p className="p-5 text-sm text-muted-foreground" role="status">
            Nenhum processo foi disponibilizado para esta identidade.
          </p>
        )}
        {processPreview.length > 0 && (
          <ul className="divide-y">
            {processPreview.map((process) => (
              <li key={process.id} className="px-5 py-4">
                <p className="font-medium">{process.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {process.process_number ?? "Número não informado"} · {process.status}
                </p>
              </li>
            ))}
          </ul>
        )}
        {isIncomplete && (
          <p className="border-t px-5 py-3 text-sm text-muted-foreground" role="status">
            A lista retornada pela API está incompleta para este resumo. Consulte a tela de
            processos para a listagem disponível.
          </p>
        )}
      </div>
    </section>
  );
}
