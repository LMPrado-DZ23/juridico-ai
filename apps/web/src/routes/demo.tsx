import { createFileRoute } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Demonstração ilustrativa — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Caso sintético de demonstração. Os dados abaixo são fictícios e não representam uma operação real.",
      },
      { property: "og:title", content: "Demonstração ilustrativa — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content:
          "Caso sintético de demonstração. Os dados abaixo são fictícios e não representam uma operação real.",
      },
      { property: "og:url", content: "https://dz23juridico.com.br/demo" },
    ],
    links: [{ rel: "canonical", href: "https://dz23juridico.com.br/demo" }],
  }),
  component: Page,
});

function Page() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-3xl px-5 py-12 lg:py-20">
        <h1 className="font-serif text-[clamp(2.5rem,4vw,4rem)] font-semibold leading-tight">
          Demonstração ilustrativa
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Caso sintético de demonstração. Os dados abaixo são fictícios e não representam uma
          operação real.
        </p>
        <section className="mt-8 space-y-4">
          {[
            [
              "Defesa",
              "A cronologia do exemplo pode sustentar a tese após conferência dos documentos.",
            ],
            ["Crítico", "Falta confirmar a origem de um registro antes de considerar o argumento."],
            ["Avaliador", "O advogado deve comparar a hipótese com a lacuna de prova."],
            ["Auditor", "A referência demonstrativa é fictícia e exige validação profissional."],
          ].map(([title, body]) => (
            <details key={title} className="rounded-lg border border-slate-300 bg-white p-4">
              <summary className="min-h-11 cursor-pointer font-semibold">{title}</summary>
              <p className="text-base leading-7 text-slate-600">{body}</p>
            </details>
          ))}
        </section>
      </main>
    </PublicPageShell>
  );
}
