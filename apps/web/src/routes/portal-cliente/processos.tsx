import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PORTAL_PROCESS_PAGE_SIZE } from "@/modules/crm/contracts/portal";
import { PortalQueryError, PortalSessionState } from "@/modules/crm/components/PortalContractState";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import { PortalLoadingState } from "@/modules/crm/components/PortalLoadingState";
import { usePortalProcesses } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/processos")({
  component: PortalProcesses,
});

export function PortalProcessPagination({
  page,
  totalPages,
  disabled,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4"
      aria-label="Paginação dos processos"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || !hasPrevious}
        onClick={() => onPageChange(page - 1)}
        aria-label="Ir para a página anterior"
      >
        Página anterior
      </Button>
      <span className="text-sm text-muted-foreground" aria-live="polite">
        Página {page} de {totalPages}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || !hasNext}
        onClick={() => onPageChange(page + 1)}
        aria-label="Ir para a próxima página"
      >
        Próxima página
      </Button>
    </nav>
  );
}

function PortalProcesses() {
  return (
    <PortalRouteGuard>
      <PortalProcessesContent />
    </PortalRouteGuard>
  );
}

function PortalProcessesContent() {
  const [page, setPage] = useState(1);
  const { loading, isAuthenticated } = useAuth();
  const query = usePortalProcesses(page);
  // Durante a troca de página, o React Query ainda não possui a resposta nova.
  // Não reduzir para a página 1 nesse intervalo, pois isso cancela a navegação
  // antes que a consulta com o novo offset termine.
  const totalPages = query.data
    ? Math.max(1, Math.ceil(query.data.total / PORTAL_PROCESS_PAGE_SIZE))
    : Math.max(1, page);

  useEffect(() => {
    if (query.data) {
      setPage((currentPage) => Math.min(currentPage, totalPages));
    }
  }, [query.data, totalPages]);

  if (loading || !isAuthenticated) {
    return (
      <section className="space-y-6" aria-labelledby="portal-processes-title">
        <PortalSessionState loading={loading} isAuthenticated={isAuthenticated} />
      </section>
    );
  }

  if (query.isPending) {
    return (
      <PortalLoadingState label="Carregando processos do Portal do cliente">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-[30rem] max-w-full" />
        <Skeleton className="h-72" />
      </PortalLoadingState>
    );
  }

  if (query.isError) {
    return (
      <section className="space-y-6" aria-labelledby="portal-processes-title">
        <PortalQueryError error={query.error} onRetry={() => void query.refetch()} />
      </section>
    );
  }

  return (
    <section className="space-y-6" aria-labelledby="portal-processes-title">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Portal do cliente / processos
        </p>
        <h1 id="portal-processes-title" className="text-3xl font-semibold tracking-tight">
          Meus Processos
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Lista de processos vinculados à sua identidade autenticada.
        </p>
      </div>

      {query.data.items.length === 0 && query.data.total === 0 ? (
        <div className="rounded-md border border-dashed bg-card p-10 text-center" role="status">
          <h2 className="font-semibold">Nenhum processo disponível</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Não há processos publicados para a identidade autenticada neste momento.
          </p>
        </div>
      ) : query.data.items.length === 0 ? (
        <div className="rounded-md border border-dashed bg-card p-10 text-center" role="status">
          <h2 className="font-semibold">Nenhum processo nesta página</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            A lista mudou enquanto você navegava. Volte para uma página disponível.
          </p>
          <Button type="button" className="mt-4" onClick={() => setPage(totalPages)}>
            Ir para a última página
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-border bg-card shadow-none">
          <div className="border-b px-5 py-4">
            <p className="text-sm text-muted-foreground">
              {query.data.total} processo{query.data.total === 1 ? "" : "s"} disponível
              {query.data.total === 1 ? "" : "is"} no contrato do Portal
            </p>
            {query.isFetching && (
              <p className="mt-1 text-xs text-muted-foreground" role="status">
                Atualizando a página…
              </p>
            )}
          </div>
          <div
            className="overflow-x-auto"
            tabIndex={0}
            aria-label="Tabela de processos — deslize horizontal para ver todas as colunas"
            aria-busy={query.isFetching}
          >
            <table className="w-full min-w-[42rem] text-left text-sm">
              <caption className="sr-only">Processos vinculados à sua identidade</caption>
              <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Processo
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Tribunal
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Atualizado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {query.data.items.map((process) => (
                  <tr key={process.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium">{process.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {process.process_number ?? "Número não informado"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {process.court ?? "Não informado"}
                      {process.court_branch ? ` · ${process.court_branch}` : ""}
                    </td>
                    <td className="px-5 py-4">{process.status}</td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(
                        new Date(process.updated_at),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PortalProcessPagination
            page={page}
            totalPages={totalPages}
            disabled={query.isFetching}
            onPageChange={setPage}
          />
        </div>
      )}
    </section>
  );
}
