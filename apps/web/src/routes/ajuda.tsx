import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

export const Route = createFileRoute("/ajuda")({
  validateSearch: (search: Record<string, unknown>): { q: string } => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({
    meta: [
      { title: "Central de ajuda — DZ23 Jurídico.IA" },
      {
        name: "description",
        content: "Encontre informações sobre o piloto, a demonstração e a privacidade.",
      },
      { property: "og:title", content: "Central de ajuda — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Encontre informações sobre o piloto, a demonstração e a privacidade.",
      },
      { property: "og:url", content: "https://dz23juridico.com.br/ajuda" },
    ],
    links: [{ rel: "canonical", href: "https://dz23juridico.com.br/ajuda" }],
  }),
  component: Page,
});

function Page() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-3xl px-5 py-12 lg:py-20">
        <h1 className="font-serif text-[clamp(2.5rem,4vw,4rem)] font-semibold leading-tight">
          Central de ajuda
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Encontre informações sobre o piloto, a demonstração e a privacidade.
        </p>
        <HelpTopics />
      </main>
    </PublicPageShell>
  );
}

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function HelpTopics() {
  const { q } = Route.useSearch();
  const query = normalizeSearch(q);
  const topics = [
    [
      "Como funciona o piloto?",
      "O escopo previsto inclui cível, consumo e JEC. A disponibilidade depende de homologação.",
      "/piloto",
    ],
    ["Quanto custa?", "Os preços estão em definição.", "/precos"],
    ["Como revisar uma sugestão?", "Confira a fonte e o contexto antes de decidir.", "/demo"],
    [
      "Como exercer direitos de privacidade?",
      "Consulte o canal do titular na política.",
      "/privacidade",
    ],
  ] as const;
  return (
    <section className="mt-8 space-y-4">
      <form action="/ajuda" method="get" className="flex flex-wrap gap-3">
        <label className="grid flex-1 gap-2 text-sm font-semibold">
          Buscar na ajuda
          <input
            name="q"
            key={q}
            defaultValue={q}
            className="min-h-11 rounded-md border border-slate-400 bg-white px-3"
          />
        </label>
        <button className="public-action self-end" type="submit">
          Buscar
        </button>
      </form>
      <p role="status" className="text-sm text-slate-600">
        {topics.filter(([title, answer]) => normalizeSearch(title + " " + answer).includes(query))
          .length === 0
          ? "Nenhuma resposta encontrada. Tente outro termo."
          : ""}
      </p>
      {query && (
        <Link
          to="/ajuda"
          search={{ q: "" }}
          className="inline-flex min-h-11 items-center underline"
        >
          Limpar busca
        </Link>
      )}
      {topics
        .filter(([title, answer]) => normalizeSearch(title + " " + answer).includes(query))
        .map(([title, answer, to]) => (
          <article key={title} className="border-b border-slate-300 py-4">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-slate-600">{answer}</p>
            <Link to={to} className="inline-flex min-h-11 items-center underline">
              Saiba mais
            </Link>
          </article>
        ))}
    </section>
  );
}
