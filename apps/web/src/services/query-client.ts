import { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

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
        retry: (failureCount, error: unknown) => {
          // Don't retry on auth or validation errors
          if (
            error &&
            typeof error === "object" &&
            "type" in error &&
            (error.type === "unauthorized" || error.type === "validation")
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
};
