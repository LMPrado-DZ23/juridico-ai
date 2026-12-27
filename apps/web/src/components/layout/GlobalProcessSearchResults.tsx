import { useEffect, useState } from "react";
import { Gavel } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useProcessIdentity, useProcessListPage } from "@/modules/legal-process/hooks/use-process";

/** Busca somente na API de processos já autorizada para a sessão atual. */
export function GlobalProcessSearchResults({
  query,
  onSelect,
}: {
  query: string;
  onSelect: (id: string) => void;
}) {
  const online = useOnlineStatus();
  const identity = useProcessIdentity();
  const normalized = query.trim().slice(0, 120);
  const [term, setTerm] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(normalized), 250);
    return () => window.clearTimeout(timer);
  }, [normalized]);
  const settled = online && normalized.length >= 3 && term === normalized;
  const ready = settled && identity.ready && !!identity.userId && !!identity.companyId;
  const scope = ready ? `${identity.userId}:${identity.companyId}` : "";
  // O texto digitado permanece no navegador, fora de URLs e registros de acesso.
  const result = useProcessListPage({}, scope);
  const fold = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR");
  const matches = (result.data?.items ?? []).filter((item) =>
    fold(`${item.title} ${item.process_number ?? ""}`).includes(fold(term)),
  );
  if (normalized.length < 3) return null;
  return (
    <section aria-label="Processos encontrados" className="space-y-1 border-t pt-3">
      <h3 className="px-3 text-sm font-semibold">Processos</h3>
      {!online ? (
        <p role="status" className="px-3 text-sm">
          Conecte-se para buscar processos.
        </p>
      ) : !identity.ready || !identity.userId || !identity.companyId ? (
        <p role="status" className="px-3 text-sm">
          Valide a sessão e a empresa para buscar processos.
        </p>
      ) : !ready || result.isLoading || result.isFetching ? (
        <p role="status" className="px-3 text-sm">
          Buscando processos…
        </p>
      ) : result.isError ? (
        <div className="space-y-1 px-3 text-sm">
          <p role="alert">Não foi possível consultar processos autorizados.</p>
          <button
            type="button"
            className="min-h-11 underline"
            onClick={() => void result.refetch()}
          >
            Tentar novamente
          </button>
        </div>
      ) : !matches.length ? (
        <p role="status" className="px-3 text-sm">
          Nenhum processo encontrado.
        </p>
      ) : (
        <>
          <p role="status" className="sr-only">
            {matches.length}{" "}
            {matches.length === 1 ? "processo encontrado" : "processos encontrados"} nos registros
            carregados.
          </p>
          {matches.slice(0, 8).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left hover:bg-muted focus-visible:bg-muted"
            >
              <Gavel size={18} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block break-words">{item.title}</span>
                {item.process_number && (
                  <span className="block text-xs text-muted-foreground">{item.process_number}</span>
                )}
              </span>
            </button>
          ))}
          {matches.length > 8 && (
            <p className="px-3 text-xs text-muted-foreground">
              Exibindo os primeiros 8 resultados. Refine a busca para encontrar outros processos.
            </p>
          )}
        </>
      )}
      {ready && result.data?.total != null && result.data.total > result.data.items.length && (
        <p className="px-3 text-xs text-muted-foreground">
          A busca abrange os 100 processos mais recentes disponíveis.
        </p>
      )}
    </section>
  );
}
