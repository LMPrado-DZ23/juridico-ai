import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/precos")({
  head: () => ({
    meta: [
      { title: "Preços em definição — DZ23 Jurídico.IA" },
      {
        name: "description",
        content: "Preços e condições do piloto DZ23 Jurídico.IA ainda estão em definição.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Preços em definição — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Preços e condições do piloto DZ23 Jurídico.IA ainda estão em definição.",
      },
      { property: "og:url", content: `${SITE_URL}/precos` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Preços em definição — DZ23 Jurídico.IA" },
      {
        name: "twitter:description",
        content: "Preços e condições do piloto DZ23 Jurídico.IA ainda estão em definição.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/precos` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Preços em definição — DZ23 Jurídico.IA",
          description: "Preços e condições do piloto DZ23 Jurídico.IA ainda estão em definição.",
          url: `${SITE_URL}/precos`,
          inLanguage: "pt-BR",
        }),
      },
    ],
  }),
  component: PrecosPage,
});

function PrecosPage() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
            Disponibilidade e contratação
          </p>
          <h1 className="dz-display-title mt-4 font-semibold text-[#10263a]">
            Preços em definição.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            O DZ23 está em implantação. Valores, limites e condições comerciais serão publicados
            quando o escopo e os serviços do piloto estiverem homologados.
          </p>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            Não há preço, teste gratuito ou resultado comercial anunciado nesta página.
          </p>
          <Link
            to="/piloto"
            className="mt-8 inline-flex min-h-11 items-center gap-2 bg-[#10263a] px-5 font-semibold text-white hover:bg-[#173b59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Ver condições do piloto <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </PublicPageShell>
  );
}
