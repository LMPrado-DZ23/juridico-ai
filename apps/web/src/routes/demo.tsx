import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, CircleAlert, FileText, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://www.dz23juridico.com.br";
const roles = ["Defesa", "Crítico", "Avaliador", "Auditor"] as const;
type Role = (typeof roles)[number];
const content: Record<Role, { title: string; body: string; source: string }> = {
  Defesa: {
    title: "Tese de defesa",
    body: "A cronologia descrita no exemplo pode sustentar a ausência de nexo, desde que os documentos sejam confirmados pelo advogado.",
    source: "Referência fictícia: Documento demonstrativo A, seção 2",
  },
  Crítico: {
    title: "Ponto de contestação",
    body: "A conclusão depende de um registro ainda não apresentado. Sem validar sua origem e integridade, a tese permanece incompleta.",
    source: "Referência fictícia: Documento demonstrativo B, página 4",
  },
  Avaliador: {
    title: "Síntese para revisão",
    body: "Há uma hipótese favorável e uma lacuna probatória. A relevância de cada elemento exige análise profissional do contexto.",
    source: "Síntese ilustrativa, sem consulta externa",
  },
  Auditor: {
    title: "Verificações pendentes",
    body: "As referências abaixo foram inventadas para esta interface. Não correspondem a legislação, jurisprudência ou autos reais.",
    source: "Auditoria demonstrativa: origem não validada",
  },
};

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Demonstração ilustrativa — DZ23 Jurídico.IA" },
      {
        name: "description",
        content: "Explore uma demonstração fictícia da sala de debate multi-IA DZ23.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Demonstração ilustrativa — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Explore uma demonstração fictícia da sala de debate multi-IA DZ23.",
      },
      { property: "og:url", content: `${SITE_URL}/demo` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Demonstração ilustrativa — DZ23 Jurídico.IA" },
      {
        name: "twitter:description",
        content: "Explore uma demonstração fictícia da sala de debate multi-IA DZ23.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/demo` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Demonstração ilustrativa — DZ23 Jurídico.IA",
          description: "Explore uma demonstração fictícia da sala de debate multi-IA DZ23.",
          url: `${SITE_URL}/demo`,
          inLanguage: "pt-BR",
        }),
      },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  const [role, setRole] = useState<Role>("Defesa");
  const item = content[role];
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <span className="border border-amber-600/30 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">
            Demonstração ilustrativa · dados fictícios
          </span>
          <span className="text-sm text-slate-600">
            Sem conexão a modelos, processos ou bases jurídicas
          </span>
        </div>
        <div className="grid gap-10 lg:grid-cols-[.72fr_1.28fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[.14em] text-blue-700">
              Sala de debate
            </p>
            <h1 className="dz-display-title mt-3 font-semibold text-[#10263a]">
              Quatro perspectivas. Revisão do advogado.
            </h1>
            <p className="mt-5 max-w-xl leading-7 text-slate-600">
              Exemplo de interface com papéis distintos, referências sintéticas e espaço para
              intervenção humana. Nenhuma análise jurídica real é executada nesta página.
            </p>
            <div className="mt-8 border-l-2 border-blue-500 pl-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Intervenção do advogado · exemplo
              </p>
              <p className="mt-2 text-sm leading-6 text-[#10263a]">
                “Confirmar a origem do documento antes de considerar essa hipótese.”
              </p>
            </div>
            <Link
              to="/piloto"
              className="mt-8 inline-flex min-h-11 items-center gap-2 bg-[#10263a] px-5 font-semibold text-white hover:bg-[#173b59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Conversar sobre o piloto <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </section>
          <section
            aria-label="Painel fictício de debate"
            className="border border-slate-300 bg-white"
          >
            <div
              className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4"
              role="tablist"
              aria-label="Papéis da demonstração"
            >
              {roles.map((name) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={role === name}
                  onClick={() => setRole(name)}
                  className={`min-h-11 px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${role === name ? "bg-[#10263a] text-white" : "text-slate-700 hover:bg-slate-100"}`}
                >
                  {name}
                </button>
              ))}
            </div>
            <div role="tabpanel" className="p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center bg-blue-50 text-blue-800">
                  <FileText aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Caso fictício · exemplo 0000-00
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#10263a]">{item.title}</h2>
                </div>
              </div>
              <p className="mt-6 leading-7 text-slate-700">{item.body}</p>
              <p className="mt-5 border-l-2 border-slate-300 pl-3 text-sm text-slate-600">
                {item.source}
              </p>
              <div className="mt-7 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-2">
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <CircleAlert aria-hidden="true" className="h-4 w-4 text-amber-700" />
                  Referência não verificada
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <ShieldCheck aria-hidden="true" className="h-4 w-4 text-blue-700" />A decisão
                  requer revisão humana
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-slate-200 bg-[#f7f5f1] px-5 py-3 text-xs text-slate-600">
              <Check aria-hidden="true" className="h-4 w-4" />
              Conteúdo sintético, sem fonte externa
            </div>
          </section>
        </div>
      </main>
    </PublicPageShell>
  );
}
