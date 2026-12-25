import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";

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
  useEffect(() => {
    // Não há contrato OIDC W2 disponível para validar este retorno.
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-md space-y-4 rounded-md border border-border bg-card p-6 shadow-none">
        <img
          src="/dz23-juridico-logo.webp"
          alt="DZ23 Jurídico.IA"
          className="mb-3 h-12 w-auto max-w-[190px] object-contain object-left"
        />
        <h1 className="text-xl font-semibold">Autorização Google indisponível</h1>
        <p role="alert">O retorno não pode ser validado até a integração OIDC estar disponível.</p>
        <Link className="underline" to="/auth/login">
          Voltar ao login
        </Link>
      </section>
    </main>
  );
}
