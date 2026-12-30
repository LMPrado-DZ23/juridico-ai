import {
  Outlet,
  Link,
  createRootRoute,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { ErrorBoundary } from "../components/feedback/ErrorBoundary";
import { installGlobalErrorHandlers } from "../services/errors/global-handler";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { authServiceAvailable } from "../lib/auth-availability";
const Toaster = lazy(() =>
  import("@/components/ui/sonner").then(({ Toaster: Component }) => ({ default: Component })),
);
const CookieBanner = lazy(() =>
  import("../components/legal/CookieBanner").then(({ CookieBanner: Component }) => ({
    default: Component,
  })),
);
const OnboardingTour = lazy(() =>
  import("../components/onboarding/OnboardingTour").then(({ OnboardingTour: Component }) => ({
    default: Component,
  })),
);
const SofiaSiteAssistant = lazy(() =>
  import("../components/public/SofiaSiteAssistant").then(({ SofiaSiteAssistant: Component }) => ({
    default: Component,
  })),
);

const PrivateArea = lazy(() =>
  import("../components/layout/PrivateArea").then(({ PrivateArea: Component }) => ({
    default: Component,
  })),
);

// CSS centralizado DZ23
import "../styles.css";

function NotFoundComponent() {
  const [query, setQuery] = useState("");
  const pages = [
    { label: "Início", to: "/" },
    { label: "Plataforma", to: "/#como-funciona" },
    { label: "Áreas jurídicas", to: "/areas-juridicas" },
    { label: "Planos e disponibilidade", to: "/planos" },
    { label: "Privacidade", to: "/privacidade" },
    { label: "Termos de uso", to: "/termos" },
    ...(authServiceAvailable ? [{ label: "Entrar", to: "/auth/login" }] : []),
  ];
  const filteredPages = pages.filter((page) =>
    page.label.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR")),
  );

  return (
    <>
      <title>404 — Página não encontrada | DZ23 Jurídico.IA</title>
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
        <div className="w-full max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            DZ23 Jurídico.IA
          </p>
          <h1 className="mt-3 text-6xl font-semibold tracking-tight">404</h1>
          <h2 className="mt-3 text-2xl font-semibold">Não encontramos esta página.</h2>
          <p className="mt-2 text-base leading-7 text-muted-foreground">
            Confira o endereço ou procure uma página do site.
          </p>
          <label htmlFor="not-found-search" className="mt-7 block text-sm font-medium">
            Buscar páginas do DZ23
          </label>
          <input
            id="not-found-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: áreas jurídicas"
            className="mt-2 min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <nav aria-label="Páginas úteis" className="mt-5">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {filteredPages.length === 0
                ? "Nenhuma página encontrada. Tente outro termo."
                : `${filteredPages.length} ${filteredPages.length === 1 ? "página encontrada" : "páginas encontradas"}`}
            </p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {filteredPages.map((page) => (
                <li key={page.to}>
                  <Link
                    to={page.to}
                    className="inline-flex min-h-11 w-full items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
    </>
  );
}

function DeferredPublicEnhancements({
  pathname,
  isPublic,
}: {
  pathname: string;
  isPublic: boolean;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isPublic) return;

    let timeoutId: number | undefined;
    const loadEnhancements = () => setReady(true);
    const idleCallback = window.requestIdleCallback;

    if (idleCallback) {
      const idleId = idleCallback(loadEnhancements, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    timeoutId = window.setTimeout(loadEnhancements, 1000);
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [isPublic]);

  if (!ready) return null;

  return (
    <>
      <CookieBanner />
      {!pathname.startsWith("/auth") && !pathname.startsWith("/e2e/") && <SofiaSiteAssistant />}
    </>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const isDev = import.meta.env.DEV;
  const route =
    typeof window !== "undefined" ? window.location.pathname + window.location.search : "?";
  const errorMessage =
    error instanceof Error ? error.message : "Algo deu errado. Tente recarregar.";
  const errorStack = error instanceof Error ? error.stack : undefined;

  useEffect(() => {
    const normalizedError = error instanceof Error ? error : new Error(errorMessage);
    console.error("[RootErrorBoundary]", {
      message: normalizedError.message,
      stack: normalizedError.stack,
      route,
      at: new Date().toISOString(),
    });
    reportLovableError(normalizedError, {
      boundary: "tanstack_root_error_component",
      extra: { route },
    });
  }, [error, errorMessage, route]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-xl font-semibold tracking-tight">A página não pôde ser carregada</h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Rota: <code>{route}</code>
        </p>

        {isDev && errorStack && (
          <details className="mt-4 text-left">
            <summary className="cursor-pointer text-xs font-mono text-muted-foreground">
              Stack trace (dev)
            </summary>
            <pre className="mt-2 p-3 bg-muted text-xs overflow-auto max-h-80 rounded whitespace-pre-wrap break-words">
              {errorStack}
            </pre>
          </details>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Início
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      // Leaf routes define titles. The not-found component supplies its own title.
      {
        name: "description",
        content:
          "O DZ23 Jurídico.IA está em implantação. Consulte as páginas públicas para conhecer o escopo planejado e as limitações atuais.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "DZ23 Jurídico.IA" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: "https://www.dz23juridico.com.br/og-image.svg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "DZ23 Jurídico.IA — inteligência jurídica com decisão humana",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://www.dz23juridico.com.br/og-image.svg" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "theme-color", content: "#4f46e5" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "DZ23 Jurídico" },
      { title: "DZ23 Jurídico.IA" },
    ],
    links: [
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "/dz23-favicon-32.png",
      },
      { rel: "manifest", href: "/manifest.json" },
      {
        rel: "preload",
        href: "/fonts/inter/inter-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/source-serif-4-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "apple-touch-icon",
        href: "/apple-touch-icon.png",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "DZ23 Jurídico.IA",
          url: "https://www.dz23juridico.com.br",
          logo: "https://www.dz23juridico.com.br/dz23-juridico-logo.webp",
          sameAs: [],
          description:
            "Plataforma brasileira de inteligência artificial jurídica para escritórios de advocacia.",
        }),
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Match concrete URLs (for example /processos/:id) against the route tree.
  // Checking routesByPath by exact key incorrectly treats every dynamic route as
  // unknown, which bypasses SidebarLayout and its session gate.
  const isUnknownRoute = !router.getMatchedRoutes(pathname).foundRoute;

  const isPublic =
    pathname === "/" ||
    pathname === "/areas-juridicas" ||
    pathname === "/precos" ||
    pathname === "/planos" ||
    pathname === "/ajuda" ||
    pathname === "/demo" ||
    pathname === "/piloto" ||
    pathname === "/privacidade" ||
    pathname === "/termos" ||
    pathname.startsWith("/auth") ||
    (import.meta.env.VITE_E2E_AUTHENTICATED === "1" && pathname.startsWith("/e2e/")) ||
    isUnknownRoute;

  useEffect(() => {
    installGlobalErrorHandlers();
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            void import("@/services/production-logger").then(({ logger }) =>
              logger.info("SW registered", { scope: registration.scope }),
            );
          })
          .catch((registrationError) => {
            void import("@/services/production-logger").then(({ logger }) =>
              logger.error("SW registration failed: ", registrationError),
            );
          });
      });
    }
  }, []);

  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20">
        <ErrorBoundary>
          <div className="relative flex min-h-screen flex-col bg-background">
            {isPublic ? (
              <div className="flex-1 w-full">
                <Outlet />
              </div>
            ) : (
              <Suspense
                fallback={
                  <main className="flex min-h-screen items-center justify-center bg-background">
                    <p className="text-sm text-muted-foreground">Carregando área segura…</p>
                  </main>
                }
              >
                <PrivateArea>
                  <Outlet />
                </PrivateArea>
              </Suspense>
            )}
          </div>
        </ErrorBoundary>
        <Suspense fallback={null}>
          {(!isPublic || pathname.startsWith("/auth") || pathname.startsWith("/e2e/")) && (
            <Toaster position="top-right" richColors />
          )}
          <DeferredPublicEnhancements pathname={pathname} isPublic={isPublic} />
          {!isPublic && <OnboardingTour />}
        </Suspense>
        <Scripts />
      </body>
    </html>
  );
}
