import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { googleOAuth } from "@/integrations/google";

export const Route = createFileRoute("/auth/google-callback")({
  head: () => ({
    meta: [
      { title: "Retorno da autorização Google — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: GoogleCallbackPage,
});

function GoogleCallbackPage() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    googleOAuth
      .completeCallback(window.location.search)
      .then((response) => {
        if (active) window.location.replace(response.redirect_to);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Não foi possível concluir a autorização Google.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section
        className="w-full max-w-md space-y-4 rounded-md border border-border bg-card p-6 shadow-none"
        role="status"
        aria-live="polite"
      >
        <img
          src="/dz23-juridico-logo.webp"
          srcSet="/dz23-juridico-logo-160.webp 160w, /dz23-juridico-logo-320.webp 320w, /dz23-juridico-logo-480.webp 480w, /dz23-juridico-logo.webp 800w"
          sizes="180px"
          width={800}
          height={253}
          alt="DZ23 Jurídico.IA"
          className="h-12 w-auto max-w-[190px] object-contain object-left"
        />
        <h1 className="text-xl font-semibold">Autorização Google</h1>
        {error ? (
          <>
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
            <Link className="text-sm font-medium text-primary underline" to="/auth/login">
              Voltar ao login
            </Link>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Validando o retorno seguro do Google…</p>
        )}
      </section>
    </main>
  );
}
