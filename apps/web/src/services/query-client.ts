import { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (!error || typeof error !== "object" || !("kind" in error)) return false;
  // Erros de autorização, validação, cancelamento e respostas inválidas exigem outra ação.
  return error.kind === "server" && failureCount < 2;
}

/**
 * Factory to create a pre-configured QueryClient
 */
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 30, // 30 minutes (replaces cacheTime)
        refetchOnWindowFocus: false, // Prevents aggressive refetching
        refetchOnReconnect: "always",
        retry: shouldRetryQuery,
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
};
