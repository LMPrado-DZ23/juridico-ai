import { isPublicRoute } from "./lib/public-route";
import { parseAppSearch, stringifyAppSearch } from "./lib/parse-search";
import { legacySessionSignal, supabase } from "./integrations/supabase/client";
import { getLegacyTokenUser } from "./services/auth/legacy-token";
import { isRejectedLegacySession } from "./services/auth/legacy-errors";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { createQueryClient } from "./services/query-client";
import { rememberLoginDestination } from "./services/auth/login-destination";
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
    parseSearch: parseAppSearch,
    stringifySearch: stringifyAppSearch,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: false,
  });

  if (typeof window !== "undefined") {
    let validationGeneration = 0;
    let invalidCandidate: { signal: AbortSignal; token?: string } | undefined;
    window.addEventListener(LEGACY_SESSION_INVALIDATED, () => {
      validationGeneration++;
    });
    const validate = async (pathname: string) => {
      const generation = ++validationGeneration;
      if (!isPublicRoute(pathname)) invalidCandidate = undefined;
      const signal = legacySessionSignal();
      const isCurrent = () =>
        generation === validationGeneration && !signal.aborted && legacySessionSignal() === signal;
      let token: string | undefined;
      if (isPublicRoute(pathname)) return;
      try {
        // O login pode navegar antes de o hook montar e hidratar o cache.
        const local = await withSessionValidationTimeout(supabase.auth.getSession());
        if (!isCurrent()) throw new SessionValidationError("network");
        const session = local.data.session;
        token = session?.access_token;
        if (local.error) throw new SessionValidationError("network");
        if (!session?.user?.id) throw new SessionValidationError("invalid");
        const cached = queryClient.getQueryData<{ user?: { id?: string }; access_token?: string }>([
          "session",
        ]);
        if (!token) throw new SessionValidationError("invalid");
        const { data, error } = await withSessionValidationTimeout(getLegacyTokenUser(token));
        if (!isCurrent()) throw new SessionValidationError("network");
        if (error) {
          if (isRejectedLegacySession(error)) throw new SessionValidationError("invalid");
          throw new SessionValidationError("network");
        }
        if (!data.user || data.user.id !== session.user.id)
          throw new SessionValidationError("invalid");
        await revalidateApiProfile(queryClient, data.user.id);
        const confirmed = await withSessionValidationTimeout(supabase.auth.getSession());
        const latest = queryClient.getQueryData<{ user?: { id?: string }; access_token?: string }>([
          "session",
        ]);
        if (!isCurrent()) throw new SessionValidationError("network");
        if (
          confirmed.error ||
          confirmed.data.session?.user.id !== data.user.id ||
          confirmed.data.session?.access_token !== token ||
          ((latest?.user?.id !== data.user.id || latest?.access_token !== token) &&
            (latest?.user?.id !== cached?.user?.id ||
              latest?.access_token !== cached?.access_token))
        )
          throw new SessionValidationError("network");
        if (latest?.user?.id !== data.user.id || latest?.access_token !== token)
          queryClient.setQueryData(["session"], confirmed.data.session);
      } catch (error) {
        if (!isCurrent()) throw new SessionValidationError("network");
        if (error instanceof SessionValidationError) {
          if (error.reason === "invalid") invalidCandidate = { signal, token };
          throw error;
        }
        throw new SessionValidationError("network");
      }
    };
    const failure = (
      reason: "network" | "invalid" | "unavailable",
      retry?: () => void,
      pathname?: string,
    ) => {
      if (reason === "invalid") {
        const candidate = invalidCandidate;
        if (!candidate) return;
        void withSessionValidationTimeout(supabase.auth.getSession())
          .then(({ data, error }) => {
            if (invalidCandidate !== candidate) return;
            if (
              error ||
              candidate.signal.aborted ||
              legacySessionSignal() !== candidate.signal ||
              data.session?.access_token !== candidate.token
            ) {
              showSessionValidationNotice("network", retry);
              return;
            }
            invalidateLegacySession();
            queryClient.setQueryData(["session"], null);
            showSessionValidationNotice(reason, retry, () => {
              rememberLoginDestination(pathname);
              void router.navigate({ to: "/auth/login", replace: true });
            });
          })
          .catch(() => {
            if (
              invalidCandidate === candidate &&
              !candidate.signal.aborted &&
              legacySessionSignal() === candidate.signal
            )
              showSessionValidationNotice("network", retry);
          });
        return;
      }
      showSessionValidationNotice(reason, retry);
    };
    installHistorySessionValidation(router.history, validate, failure);
  }
  return router;
};
