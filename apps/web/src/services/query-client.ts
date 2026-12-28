import { QueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

const identityKeys = new Set(["session", "profile"]);
const generations = new WeakMap<QueryClient, number>();
const detachMutationObservers = new WeakMap<QueryClient, Set<() => void>>();

function isIdentityQuery(key: QueryKey) {
  return identityKeys.has(String(key[0] ?? ""));
}

/** Descarta dados privados de negócio, inclusive consultas em andamento. */
export function clearSensitiveQueries(client: QueryClient) {
  generations.set(client, (generations.get(client) ?? 0) + 1);
  for (const detach of [...(detachMutationObservers.get(client) ?? [])]) detach();
  client.removeQueries({ predicate: (query) => !isIdentityQuery(query.queryKey) });
  client.getMutationCache().clear();
}

type SessionIdentity = { user?: { id?: string } } | null;
type ProfileIdentity = { company_id?: string | null } | null;

/** Mantém consultas de negócio separadas por identidade e descarta dados da fronteira anterior. */
export function createQueryClient() {
  let userId: string | null = null;
  let companyId: string | null = null;

  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: "always",
        retry: (failureCount, error: unknown) => {
          if (
            error &&
            typeof error === "object" &&
            "kind" in error &&
            [
              "unauthorized",
              "forbidden",
              "validation",
              "aborted",
              "expired",
              "not_found",
              "invalid_response",
            ].includes(String(error.kind))
          )
            return false;
          return failureCount < 2;
        },
      },
      mutations: {
        onError: (error: unknown) => {
          const message =
            error instanceof Error ? error.message : "Ocorreu um erro ao processar sua solicitação";
          toast.error(message);
        },
      },
    },
  });

  // Limpar o cache não cancela a execução de uma mutação já iniciada. O
  // observador também pode atualizar suas opções durante uma renderização.
  const detach = new Set<() => void>();
  const observerDetachers = new WeakMap<object, () => void>();
  detachMutationObservers.set(client, detach);
  client.getMutationCache().subscribe((event) => {
    // callbacks passados diretamente a mutate pertencem ao observador.
    if (event.type === "observerAdded") {
      const release = () => event.mutation.removeObserver(event.observer);
      observerDetachers.set(event.observer, release);
      detach.add(release);
      return;
    }
    if (event.type === "observerRemoved") {
      const release = observerDetachers.get(event.observer);
      if (release) detach.delete(release);
      observerDetachers.delete(event.observer);
      return;
    }
    if (event.type !== "added") return;
    const mutation = event.mutation;
    const generation = generations.get(client) ?? 0;
    const current = () => (generations.get(client) ?? 0) === generation;
    const setOptions = mutation.setOptions.bind(mutation);
    type Options = Parameters<typeof mutation.setOptions>[0];
    const guardedOptions = (options: Options): Options => ({
      ...options,
      onMutate: (...args) => (current() ? options.onMutate?.(...args) : undefined),
      mutationFn:
        options.mutationFn &&
        ((...args) => {
          if (!current()) throw new Error("A identidade da sessão mudou");
          return options.mutationFn!(...args);
        }),
      onSuccess: (...args) => (current() ? options.onSuccess?.(...args) : undefined),
      onError: (...args) => (current() ? options.onError?.(...args) : undefined),
      onSettled: (...args) => (current() ? options.onSettled?.(...args) : undefined),
    });
    mutation.setOptions = (options) => setOptions(guardedOptions(options));
    setOptions(guardedOptions(mutation.options));
  });

  // Permissões e flags também dependem da empresa, mesmo quando a chave não a inclui.
  const removeTenantQueries = () => {
    clearSensitiveQueries(client);
  };

  client.getQueryCache().subscribe((event) => {
    if (event.type !== "updated" || event.action.type !== "success") return;
    const { queryKey, state } = event.query;
    if (queryKey[0] === "session") {
      const nextUser = (state.data as SessionIdentity)?.user?.id ?? null;
      if (nextUser === userId) return;
      userId = nextUser;
      companyId = null;
      removeTenantQueries();
      client.removeQueries({
        predicate: (query) => isIdentityQuery(query.queryKey) && query.queryKey[0] !== "session",
      });
    } else if (queryKey[0] === "profile" && userId && queryKey[1] === userId) {
      const nextCompany = (state.data as ProfileIdentity)?.company_id ?? null;
      if (nextCompany === companyId) return;
      companyId = nextCompany;
      removeTenantQueries();
    }
  });

  return client;
}
