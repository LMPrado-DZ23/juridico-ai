import { QueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

const identityKeys = new Set(["session", "profile"]);

function isIdentityQuery(key: QueryKey) {
  return identityKeys.has(String(key[0] ?? ""));
}

/** Descarta dados privados de negócio, inclusive consultas em andamento. */
export function clearSensitiveQueries(client: QueryClient) {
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
