import { isPublicRoute } from "./lib/public-route";
import { supabase } from "./integrations/supabase/client";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { createQueryClient } from "./services/query-client";
import {
  installHistorySessionValidation,
  revalidateApiProfile,
  SessionValidationError,
  showSessionValidationNotice,
  withSessionValidationTimeout,
} from "./services/history-session-cache";

import "./styles.css";
import {
  invalidateLegacySession,
  LEGACY_SESSION_INVALIDATED,
} from "./services/auth/legacy-session";

export const getRouter = () => {
  const queryClient = createQueryClient();
  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: false,
  });

  if (typeof window !== "undefined") {
    let validationGeneration = 0;
    window.addEventListener(LEGACY_SESSION_INVALIDATED, () => {
      validationGeneration++;
    });
    const validate = async (pathname: string) => {
      const generation = ++validationGeneration;
      if (isPublicRoute(pathname)) return;
      try {
        // O login pode navegar antes de o hook montar e hidratar o cache.
        const local = await withSessionValidationTimeout(supabase.auth.getSession());
        const session = local.data.session;
        if (local.error || !session?.user?.id) throw new SessionValidationError("invalid");
        const cached = queryClient.getQueryData<{ user?: { id?: string } }>(["session"]);
        if (cached?.user?.id && cached.user.id !== session.user.id)
          throw new SessionValidationError("invalid");
        const { data, error } = await withSessionValidationTimeout(supabase.auth.getUser());
        if (error) {
          if (
            error.status === 401 ||
            error.status === 403 ||
            error.name === "AuthSessionMissingError"
          )
            throw new SessionValidationError("invalid");
          throw new SessionValidationError("network");
        }
        if (!data.user || data.user.id !== session.user.id)
          throw new SessionValidationError("invalid");
        await revalidateApiProfile(queryClient, data.user.id);
        const confirmed = await withSessionValidationTimeout(supabase.auth.getSession());
        const latest = queryClient.getQueryData<{ user?: { id?: string } }>(["session"]);
        if (generation !== validationGeneration) throw new SessionValidationError("network");
        if (
          confirmed.error ||
          confirmed.data.session?.user.id !== data.user.id ||
          (latest?.user?.id && latest.user.id !== data.user.id)
        )
          throw new SessionValidationError("invalid");
        if (!latest?.user?.id) queryClient.setQueryData(["session"], confirmed.data.session);
      } catch (error) {
        if (error instanceof SessionValidationError) throw error;
        throw new SessionValidationError("network");
      }
    };
    const failure = (reason: "network" | "invalid" | "unavailable", retry?: () => void) => {
      if (reason === "invalid") {
        invalidateLegacySession();
        queryClient.setQueryData(["session"], null);
      }
      showSessionValidationNotice(reason, retry);
    };
    installHistorySessionValidation(router.history, validate, failure);
  }
  return router;
};
