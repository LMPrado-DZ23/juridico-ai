import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: "Planos e disponibilidade — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Consulte a disponibilidade, o escopo e as condições de contratação do DZ23 Jurídico.IA.",
      },
      { property: "og:title", content: "Planos e disponibilidade — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Consulte a disponibilidade e as condições de contratação do DZ23 Jurídico.IA.",
      },
      { property: "og:url", content: `${SITE_URL}/planos` },
      { property: "og:type", content: "website" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/planos` }],
    scripts: [],
  }),
  component: PlanosPage,
});

function PlanosPage() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
        <img src="/dz23-juridico-logo.webp" alt="DZ23 Jurídico.IA" className="mb-8 h-auto w-48" />
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-blue-700">
            Contratação e disponibilidade
          </p>
          <h1 className="mb-6 text-4xl font-semibold tracking-tight text-slate-900 lg:text-5xl">
            Planos e disponibilidade
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Os preços, limites e condições dependem da contratação. A disponibilidade será
            confirmada antes de qualquer ativação.
          </p>
        </div>
        <section
          aria-labelledby="plano-piloto"
          className="mt-10 max-w-2xl rounded-md border border-slate-300 bg-white p-6 sm:p-8"
        >
          <h2 id="plano-piloto" className="text-2xl font-semibold text-[#10263a]">
            Piloto e contratação
          </h2>
          <p className="mt-3 text-xl font-semibold text-[#10263a]">Sob consulta</p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
            <li>O escopo é definido antes da ativação</li>
            <li>Limites e serviços informados na contratação</li>
            <li>Recursos sujeitos à implantação e aos serviços autorizados</li>
            <li>Revisão humana nas decisões sensíveis</li>
          </ul>
          <Link
            to="/piloto"
            className="mt-6 inline-flex min-h-11 items-center gap-2 bg-[#10263a] px-5 font-semibold text-white hover:bg-[#173b59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Ver condições do piloto <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </PublicPageShell>
  );
}
