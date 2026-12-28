import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

export const Route = createFileRoute("/precos")({
  head: () => ({
    meta: [
      { title: "Preços em definição — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Preços e condições do piloto serão informados após aprovação. O escopo e os limites serão confirmados antes da ativação.",
      },
      { property: "og:title", content: "Preços em definição — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content:
          "Preços e condições do piloto serão informados após aprovação. O escopo e os limites serão confirmados antes da ativação.",
      },
      { property: "og:url", content: "https://dz23juridico.com.br/precos" },
    ],
    links: [{ rel: "canonical", href: "https://dz23juridico.com.br/precos" }],
  }),
  component: Page,
});

function Page() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-3xl px-5 py-12 lg:py-20">
        <h1 className="font-serif text-[clamp(2.5rem,4vw,4rem)] font-semibold leading-tight">
          Preços em definição
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Preços e condições do piloto serão informados após aprovação. O escopo e os limites serão
          confirmados antes da ativação.
        </p>
        <Link to="/piloto" className="public-action">
          Ver condições do piloto
        </Link>
      </main>
    </PublicPageShell>
  );
}
