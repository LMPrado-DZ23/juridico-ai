import { useEffect, useState } from "react";
import { Gavel } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { ApiClientError } from "@/services/api-client";
import { useProcessIdentity, useProcessSearch } from "@/modules/legal-process/hooks/use-process";

/** Consulta somente processos autorizados, sem colocar o termo na URL. */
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
  const scope = ready ? [identity.userId, identity.companyId].join(":") : "";
  const result = useProcessSearch(term, scope);
  const matches = result.data?.items ?? [];
  const errorKind = result.error instanceof ApiClientError ? result.error.kind : undefined;
  const accessError =
    errorKind === "unauthorized" || errorKind === "forbidden" || errorKind === "conflict";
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
      ) : !ready ? (
        <p role="status" className="px-3 text-sm">
          Preparando a busca…
        </p>
      ) : result.isLoading || result.isFetching ? (
        <p role="status" className="px-3 text-sm">
          Buscando processos…
        </p>
      ) : result.isError ? (
        <div className="space-y-1 px-3 text-sm">
          <p role="alert">
            {errorKind === "unauthorized"
              ? "Sua sessão expirou. Entre novamente para buscar processos."
              : errorKind === "forbidden"
                ? "Sua conta não tem permissão para consultar processos."
                : errorKind === "conflict"
                  ? "O contexto da empresa mudou. Atualize a sessão antes de buscar."
                  : "Não foi possível consultar processos autorizados."}
          </p>
          {!accessError && (
            <button
              type="button"
              className="min-h-11 underline"
              onClick={() => void result.refetch()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      ) : !matches.length ? (
        <p role="status" className="px-3 text-sm">
          Nenhum processo encontrado.
        </p>
      ) : (
        <>
          <p role="status" className="sr-only">
            {result.data?.total ?? 0}{" "}
            {result.data?.total === 1 ? "processo encontrado" : "processos encontrados"}.
          </p>
          {matches.map((item) => (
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
          {(result.data?.total ?? 0) > matches.length && (
            <p className="px-3 text-xs text-muted-foreground">
              Exibindo os primeiros 8 resultados. Refine a busca para encontrar outros processos.
            </p>
          )}
        </>
      )}
    </section>
  );
}
