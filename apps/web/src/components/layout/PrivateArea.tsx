import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { authServiceAvailable } from "@/lib/auth-availability";
import { createQueryClient } from "@/services/query-client";
import { SidebarLayout } from "./SidebarLayout";

export function PrivateArea({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    if (!authServiceAvailable) return;

    let cleanup: (() => void) | undefined;
    void Promise.all([
      import("@/integrations/supabase/client"),
      import("@/services/production-logger"),
    ]).then(([{ supabase }, { logger }]) => {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event) => {
        logger.info(`[Auth Event Root] ${event}`);
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        window.setTimeout(() => {
          queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== "session" });
          router.invalidate();
        }, 0);
      });
      cleanup = () => subscription.unsubscribe();
    });

    return () => cleanup?.();
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <SidebarLayout>{children}</SidebarLayout>
    </QueryClientProvider>
  );
}
