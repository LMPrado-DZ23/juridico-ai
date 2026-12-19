import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { PortalQueryError, PortalSessionState } from "@/modules/crm/components/PortalContractState";
import { usePortalProcesses } from "@/modules/crm/hooks/use-portal";

export const Route = createFileRoute("/portal-cliente/processos")({
  component: PortalProcesses,
});

function PortalProcesses() {
  const { loading, isAuthenticated } = useAuth();
  const query = usePortalProcesses();

  if (loading || !isAuthenticated) {
    return (
      <section className="space-y-6" aria-labelledby="portal-processes-title">
        <PortalSessionState loading={loading} isAuthenticated={isAuthenticated} />
      </section>
    );
  }

  if (query.isPending) {
    return (
      <section className="space-y-6" aria-labelledby="portal-processes-title" role="status">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-[30rem] max-w-full" />
        <Skeleton className="h-72" />
      </section>
    );
  }

  if (query.isError) {
    return (
      <section className="space-y-6" aria-labelledby="portal-processes-title">
        <PortalQueryError error={query.error} onRetry={() => void query.refetch()} />
      </section>
    );
  }

  const isIncomplete = query.data.total > query.data.items.length;

  return (
    <section className="space-y-6" aria-labelledby="portal-processes-title">
      <div>
        <h1 id="portal-processes-title" className="text-3xl font-bold tracking-tight">
          Meus Processos
        </h1>
        <p className="text-muted-foreground">
          Lista de processos vinculados à sua identidade autenticada.
        </p>
      </div>

      {query.data.items.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center" role="status">
          <h2 className="font-semibold">Nenhum processo disponível</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Não há processos publicados para a identidade autenticada neste momento.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="border-b px-5 py-4">
            <p className="text-sm text-muted-foreground">
              {query.data.total} processo{query.data.total === 1 ? "" : "s"} retornado
              {query.data.total === 1 ? "" : "s"} pela API
            </p>
          </div>
          <div className="overflow-x-auto">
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
          {isIncomplete && (
            <p className="border-t px-5 py-3 text-sm text-muted-foreground" role="status">
              A API informou mais processos do que os itens retornados. A paginação ainda não faz
              parte deste contrato; nenhum item adicional foi inventado.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
