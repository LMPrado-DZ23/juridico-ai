import { QueryClient, QueryClientProvider, type Query } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import { logger } from "@/services/production-logger";
import { ErrorBoundary } from "../components/feedback/ErrorBoundary";
import { installGlobalErrorHandlers } from "../services/errors/global-handler";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthenticatedProgramScopeBoundary } from "@/components/layout/ProgramScopeBoundary";
import { isPublicLegalPath, resolveProductSurface } from "@/lib/program-scope";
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

const hasSupabaseConfig = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY),
);

const SidebarLayout = lazy(() =>
  import("../components/layout/SidebarLayout").then(({ SidebarLayout: Component }) => ({
    default: Component,
  })),
);

// CSS centralizado DZ23
import "../styles.css";

function NotFoundComponent() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A página que você está procurando não existe.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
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

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      // Sitewide defaults; leaf routes override title/description and add canonical/og:image.
      { title: "DZ23 Jurídico.IA — Inteligência Artificial para Advogados" },
      {
        name: "description",
        content:
          "Plataforma brasileira de IA jurídica para escritórios: Sofia IA, análise de contratos, pesquisa de jurisprudência, assinatura eletrônica e CRM.",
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
      { name: "robots", content: "index, follow" },
      { name: "theme-color", content: "#4f46e5" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "DZ23 Jurídico" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/dz23-juridico-mark.png" },
      { rel: "manifest", href: "/manifest.json" },
      {
        rel: "apple-touch-icon",
        href: "/dz23-pwa-180.png",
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
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const surface = resolveProductSurface(import.meta.env.VITE_PRODUCT_SURFACE);

  const isPublic =
    pathname.startsWith("/auth") ||
    isPublicLegalPath(pathname) ||
    (surface === "web" &&
      (pathname === "/" ||
        pathname === "/areas-juridicas" ||
        pathname === "/planos" ||
        (import.meta.env.VITE_E2E_AUTHENTICATED === "1" && pathname.startsWith("/e2e/"))));

  useEffect(() => {
    installGlobalErrorHandlers();
    if (isPublic || !hasSupabaseConfig) return;

    let cleanup: (() => void) | undefined;
    void import("@/integrations/supabase/client").then(({ supabase }) => {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event) => {
        logger.info(`[Auth Event Root] ${event}`);
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        window.setTimeout(() => {
          queryClient.removeQueries({
            predicate: ({ queryKey }: Query) => queryKey[0] !== "session",
          });
          router.invalidate();
        }, 0);
      });
      cleanup = () => subscription.unsubscribe();
    });
    return () => cleanup?.();
  }, [isPublic, router, queryClient]);

  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      const registerWorker = () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            logger.info("SW registered", { scope: registration.scope });
          })
          .catch((registrationError) => {
            logger.error("SW registration failed: ", registrationError);
          });
      };
      if (document.readyState === "complete") registerWorker();
      else {
        window.addEventListener("load", registerWorker, { once: true });
        return () => window.removeEventListener("load", registerWorker);
      }
    }
  }, []);

  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20">
        <QueryClientProvider client={queryClient}>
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
                  <SidebarLayout>
                    <AuthenticatedProgramScopeBoundary pathname={pathname} surface={surface}>
                      <Outlet />
                    </AuthenticatedProgramScopeBoundary>
                  </SidebarLayout>
                </Suspense>
              )}
            </div>
          </ErrorBoundary>
          <Suspense fallback={null}>
            <Toaster position="top-right" richColors />
            <CookieBanner />
            {!isPublic && <OnboardingTour />}
          </Suspense>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  );
}
