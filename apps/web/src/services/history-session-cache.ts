import { authService } from "./auth/auth-service";
import type { QueryClient } from "@tanstack/react-query";
import type { createRouter } from "@tanstack/react-router";

export type SessionValidationFailure = "network" | "invalid" | "unavailable";

export class SessionValidationError extends Error {
  constructor(readonly reason: SessionValidationFailure) {
    super(reason);
  }
}

const profileValidationGeneration = new WeakMap<QueryClient, number>();

/** Executa a consulta de perfil registrada pelo cliente da API, sem aceitar cache fresco. */
export async function revalidateApiProfile(client: QueryClient, userId: string) {
  const generation = (profileValidationGeneration.get(client) ?? 0) + 1;
  profileValidationGeneration.set(client, generation);
  try {
    await client.cancelQueries({ queryKey: ["profile", userId], exact: true });
    if (profileValidationGeneration.get(client) !== generation)
      throw new SessionValidationError("network");
    const profile = await withSessionValidationTimeout(
      client.fetchQuery({
        queryKey: ["profile", userId],
        queryFn: () => authService.getProfile(userId),
        staleTime: 0,
        retry: false,
      }),
    );
    if (
      !profile ||
      profile.id !== userId ||
      !profile.company_id ||
      !profile.role_id ||
      !profile.role
    )
      throw new SessionValidationError("unavailable");
    return profile;
  } catch (error) {
    if (profileValidationGeneration.get(client) === generation)
      await client.cancelQueries({ queryKey: ["profile", userId], exact: true });
    if (error instanceof SessionValidationError) throw error;
    // Um 403 impede o acesso ao perfil, mas não invalida a sessão autenticada.
    if (
      error &&
      typeof error === "object" &&
      "kind" in error &&
      (("status" in error && error.status === 404) ||
        error.kind === "not_found" ||
        error.kind === "invalid_response" ||
        error.kind === "unavailable" ||
        error.kind === "forbidden")
    )
      throw new SessionValidationError("unavailable");
    if (error && typeof error === "object" && "kind" in error && error.kind === "unauthorized")
      throw new SessionValidationError("invalid");
    throw new SessionValidationError("network");
  }
}

/** Limita uma opera��o de revalida��o mesmo se o servi�o n�o responder. */
export async function withSessionValidationTimeout<T>(
  operation: Promise<T>,
  timeoutMs = 8000,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new SessionValidationError("network")), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Aguarda a validação do destino antes de permitir navegações internas. */
export function installHistorySessionValidation(
  history: ReturnType<typeof createRouter>["history"],
  validate: (pathname: string) => Promise<void>,
  onFailure: (reason: SessionValidationFailure, retry?: () => void, pathname?: string) => void,
  target: Window = window,
) {
  let generation = 0;
  let visibility = "";
  let hidden = false;
  let concealStyle: HTMLStyleElement | undefined;
  const hide = () => {
    if (!hidden) {
      visibility = target.document.body.style.visibility;
      hidden = true;
      target.document.body.style.visibility = "hidden";
      concealStyle = target.document.createElement("style");
      concealStyle.textContent =
        "body[data-session-validation] > :not(#session-validation-notice) { display: none !important; }";
      target.document.head.append(concealStyle);
      target.document.body.setAttribute("data-session-validation", "");
    }
  };
  const check = async (
    pathname: string,
    retrySuccess?: () => void,
    retrying = false,
  ): Promise<boolean> => {
    hide();
    const current = ++generation;
    try {
      await validate(pathname);
      if (current !== generation) return false;
      target.document.getElementById("session-validation-notice")?.remove();
      target.document.body.style.visibility = visibility;
      target.document.body.removeAttribute("data-session-validation");
      concealStyle?.remove();
      hidden = false;
      if (retrying) retrySuccess?.();
      return true;
    } catch (error) {
      if (current === generation)
        onFailure(
          error instanceof SessionValidationError ? error.reason : "network",
          () => void check(pathname, retrySuccess, true),
          pathname,
        );
      return false;
    }
  };
  const hideOnPageHide = () => {
    generation++;
    hide();
  };
  const show = (event: PageTransitionEvent) => {
    if (event.persisted) void check(target.location.pathname);
  };
  target.addEventListener("pagehide", hideOnPageHide);
  target.addEventListener("pageshow", show);
  const unblock = history.block({
    enableBeforeUnload: false,
    blockerFn: async ({ action, nextLocation }) => {
      const pop = action === "BACK" || action === "FORWARD" || action === "GO";
      const retryNavigation = () => {
        const options = { ignoreBlocker: true };
        // Após um POP bloqueado, substitui a entrada restaurada pelo destino validado.
        if (pop || action === "REPLACE")
          history.replace(nextLocation.href, nextLocation.state, options);
        else history.push(nextLocation.href, nextLocation.state, options);
      };
      const valid = await check(nextLocation.pathname, retryNavigation);
      return !valid;
    },
  });
  return () => {
    generation++;
    unblock();
    target.removeEventListener("pagehide", hideOnPageHide);
    target.removeEventListener("pageshow", show);
    if (hidden) target.document.body.style.visibility = visibility;
    target.document.body.removeAttribute("data-session-validation");
    concealStyle?.remove();
    target.document.getElementById("session-validation-notice")?.remove();
  };
}
/** Mantém a página congelada oculta até confirmar novamente a sessão. */
export function installPageSessionValidation(
  validate: () => Promise<void>,
  onFailure: (reason: SessionValidationFailure, retry: () => void) => void,
  target: Window = window,
) {
  let generation = 0;
  let previousVisibility = "";
  let hidden = false;
  const hide = () => {
    generation++;
    if (!hidden) {
      previousVisibility = target.document.body.style.visibility;
      hidden = true;
      target.document.body.style.visibility = "hidden";
    }
  };
  const resume = () => {
    const current = ++generation;
    void validate().then(
      () => {
        if (current === generation) {
          target.document.body.style.visibility = previousVisibility;
          hidden = false;
        }
      },
      (error: unknown) => {
        if (current === generation)
          onFailure(error instanceof SessionValidationError ? error.reason : "network", resume);
      },
    );
  };
  const show = (event: PageTransitionEvent) => {
    if (event.persisted) resume();
  };
  target.addEventListener("pagehide", hide);
  target.addEventListener("pageshow", show);
  return () => {
    generation++;
    target.removeEventListener("pagehide", hide);
    target.removeEventListener("pageshow", show);
    if (hidden) target.document.body.style.visibility = previousVisibility;
  };
}

/** Aviso acessível independente da árvore congelada pelo navegador. */
export function showSessionValidationNotice(
  reason: SessionValidationFailure,
  retry?: () => void,
  onLogin?: () => void,
) {
  document.getElementById("session-validation-notice")?.remove();
  const notice = document.createElement("div");
  notice.id = "session-validation-notice";
  notice.setAttribute("role", "alert");
  notice.style.cssText =
    "visibility:visible;position:fixed;inset:1rem 1rem auto;z-index:2147483647;background:#fff;color:#172033;border:2px solid #34445c;padding:1rem;max-width:36rem;box-shadow:0 2px 12px #0004";
  const message = document.createElement("p");
  message.textContent =
    reason === "invalid"
      ? "Sua sessão expirou ou não é mais válida. Entre novamente para continuar."
      : reason === "unavailable"
        ? "Não foi possível acessar o perfil. O acesso à área segura permanece bloqueado até a confirmação do perfil."
        : "Não foi possível confirmar sua sessão. Verifique a conexão e tente novamente.";
  notice.append(message);
  if (reason === "invalid") {
    const link = document.createElement("a");
    link.href = "/auth/login";
    link.textContent = "Entrar novamente";
    if (onLogin) {
      link.addEventListener("click", (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        onLogin();
      });
    }
    notice.append(link);
  } else if (retry) {
    const button = document.createElement("button");
    button.textContent = "Tentar novamente";
    button.onclick = () => {
      notice.remove();
      retry();
    };
    notice.append(button);
  } else {
    const button = document.createElement("button");
    button.textContent = "Fechar aviso";
    button.onclick = () => notice.remove();
    notice.append(button);
  }
  document.body.append(notice);
  const control = notice.querySelector<HTMLElement>("a, button");
  control?.focus();
  return () => notice.remove();
}
