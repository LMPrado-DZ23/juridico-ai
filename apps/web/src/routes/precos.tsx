import { PricingPlanner } from "@/components/public/PricingPlanner";
import { publicPricing } from "@/components/public/pricing-estimate";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

export const Route = createFileRoute("/precos")({
  head: () => ({
    meta: [
      { title: publicPricing.status === "aprovado" ? "Planos e preços" : "Preços em definição" },
      {
        name: "description",
        content:
          publicPricing.status === "aprovado"
            ? "Consulte as condições dos planos disponíveis."
            : "Preços em definição. As condições serão informadas após aprovação.",
      },
      {
        property: "og:title",
        content: publicPricing.status === "aprovado" ? "Planos e preços" : "Preços em definição",
      },
      {
        property: "og:description",
        content: "Preços em definição. As condições serão informadas após aprovação.",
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
          {publicPricing.status === "aprovado" ? "Planos e preços" : "Preços em definição"}
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          {publicPricing.status === "aprovado"
            ? "Consulte as condições e estime o custo por caso."
            : "Preços em definição. As condições serão informadas após aprovação."}
        </p>
        <PricingPlanner />
        <section className="mt-10 border-t border-slate-300 pt-6">
          <h2 className="text-xl font-semibold">Informações sobre o piloto</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Conheça o contexto do piloto e prepare uma solicitação de atendimento para apresentar as
            necessidades do seu escritório. A solicitação não garante acesso ou condições
            comerciais.
          </p>
          <Link
            to="/piloto"
            className="mt-5 inline-flex min-h-12 items-center rounded-md bg-[#10263a] px-4 font-semibold text-white focus-visible:ring-2"
          >
            Consultar informações do piloto
          </Link>
        </section>
      </main>
    </PublicPageShell>
  );
}
