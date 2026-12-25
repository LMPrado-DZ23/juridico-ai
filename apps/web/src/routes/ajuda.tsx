import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { searchHelpTopics } from "@/lib/help-topics";

export const Route = createFileRoute("/ajuda")({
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
          Consulte os fluxos previstos para o piloto e as orientações de segurança e privacidade. A
          disponibilidade dos recursos depende de homologação.
        </p>
        <HelpTopics />
      </main>
    </PublicPageShell>
  );
}

function HelpTopics() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const topics = searchHelpTopics(query);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(input.trim());
  }

  return (
    <section className="mt-8 space-y-4" aria-label="Busca e orientações">
      <form onSubmit={search} role="search" className="flex flex-wrap gap-3">
        <label className="grid flex-1 gap-2 text-sm font-semibold">
          Buscar na ajuda
          <input
            type="search"
            maxLength={200}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="min-h-11 rounded-md border border-slate-400 bg-white px-3 focus-visible:outline-2 focus-visible:outline-offset-2"
          />
        </label>
        <button className="public-action self-end" type="submit">
          Buscar
        </button>
      </form>
      <p className="text-sm text-slate-600">Evite incluir nomes ou dados de processos na busca.</p>
      <p role="status" aria-live="polite" className="text-sm text-slate-600">
        {query
          ? `${topics.length} resultado(s) para a busca.`
          : "Explore todos os tópicos de ajuda."}
      </p>
      {query && (
        <button
          type="button"
          onClick={() => {
            setInput("");
            setQuery("");
          }}
          className="inline-flex min-h-11 items-center underline"
        >
          Limpar busca
        </button>
      )}
      {topics.length === 0 && (
        <p className="text-slate-700">
          Nenhuma resposta encontrada. Tente termos como “provas”, “sigilo” ou “custo”.
        </p>
      )}
      {topics.map((topic) => (
        <article key={topic.id} className="border-b border-slate-300 py-4">
          <p className="text-sm font-medium text-slate-600">{topic.category}</p>
          <h2 className="mt-1 font-semibold">{topic.title}</h2>
          <p className="mt-2 leading-7 text-slate-700">{topic.answer}</p>
          {topic.link && (
            <Link to={topic.link} className="inline-flex min-h-11 items-center underline">
              {topic.link === "/privacidade"
                ? "Política de privacidade"
                : topic.link === "/demo"
                  ? "Demonstração ilustrativa"
                  : topic.link === "/piloto"
                    ? "Informações do piloto"
                    : "Página de preços"}
            </Link>
          )}
        </article>
      ))}
    </section>
  );
}
