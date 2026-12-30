import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { useState } from "react";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/ajuda")({
  head: () => ({
    meta: [
      { title: "Ajuda — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Informações públicas sobre o piloto, privacidade e disponibilidade do DZ23 Jurídico.IA.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Ajuda — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content:
          "Informações públicas sobre o piloto, privacidade e disponibilidade do DZ23 Jurídico.IA.",
      },
      { property: "og:url", content: `${SITE_URL}/ajuda` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Ajuda — DZ23 Jurídico.IA" },
      {
        name: "twitter:description",
        content:
          "Informações públicas sobre o piloto, privacidade e disponibilidade do DZ23 Jurídico.IA.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/ajuda` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: topics.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }),
      },
    ],
  }),
  component: AjudaPage,
});

const topics = [
  {
    question: "O projeto está aberto para uso?",
    answer:
      "O DZ23 está em implantação. A disponibilidade e o escopo do piloto serão confirmados antes de qualquer ativação.",
  },
  {
    question: "Quais áreas fazem parte do piloto?",
    answer:
      "Cível, consumo e JEC estão identificadas como área do piloto. As outras especialidades exibidas no catálogo estão planejadas.",
  },
  {
    question: "A demonstração usa processos reais?",
    answer:
      "Não. A página de demonstração usa conteúdo fictício e não consulta processos, bases jurídicas ou serviços de IA externos.",
  },
  {
    question: "Claude ou Codex já podem acessar casos?",
    answer:
      "Não. As conexões estão planejadas; dependem de backend, permissões e controles homologados.",
  },
  {
    question: "Onde posso consultar o tratamento de dados?",
    answer:
      "Consulte a Política de Privacidade. A localização de dados e os fornecedores de cada ambiente serão informados após confirmação e homologação.",
  },
  {
    question: "Como solicito informações sobre o piloto?",
    answer:
      "O formulário está preparado, mas o envio permanece indisponível até a homologação da integração. Nenhum dado inserido será transmitido.",
  },
  {
    question: "Como funciona a lista de casos?",
    answer:
      "A lista do piloto foi planejada para organizar casos por prazo, situação, responsável e processamento. A consulta operacional depende do backend e da autenticação homologados.",
  },
  {
    question: "O que aparece na ficha de um caso?",
    answer:
      "A visão planejada reúne autos, fatos, provas e fontes para revisão. Nesta fase, não há consulta a processos reais nem carregamento de autos.",
  },
  {
    question: "Como funcionam o upload e o inventário?",
    answer:
      "A jornada planejada mostra processamento e inventário por arquivo e página, inclusive quando há falha. Upload e retomada ainda dependem da API e do armazenamento homologados.",
  },
  {
    question: "Como a matriz de provas diferencia os fatos?",
    answer:
      "O desenho do produto prevê separar fatos documentados, alegados, inferidos, contraditórios e ausentes, com referência ao documento e à página. A análise operacional não está disponível.",
  },
  {
    question: "O debate multi-IA já consulta provedores?",
    answer:
      "Não. Defesa, Crítico, Avaliador e Auditor aparecem em uma demonstração sintética. Provedores, rodadas, custos e retomada reais dependem de backend homologado.",
  },
  {
    question: "A minuta pode ser gerada ou exportada?",
    answer:
      "A interface planeja referências clicáveis, revisão de citações e aprovação humana. Geração e exportação reais permanecem indisponíveis enquanto os contratos e controles do backend não forem homologados.",
  },
  {
    question: "Como funciona a fila de aprovação e o MFA?",
    answer:
      "A aprovação prevista mostra a versão em revisão e exige decisão humana. MFA, hash de versão, invalidação e registro de deliberação precisam ser confirmados pelo servidor; esta página não aprova conteúdo.",
  },
  {
    question: "O painel de administração está disponível?",
    answer:
      "Usuários, papéis, convites, provedores e cotas fazem parte do escopo planejado. Não há configuração administrativa operacional anunciada nesta página.",
  },
  {
    question: "A trilha de auditoria pode ser consultada?",
    answer:
      "O produto prevê uma trilha filtrável e somente leitura. A consulta real depende de identidade autenticada, isolamento por escritório e API homologada.",
  },
  {
    question: "Como começo e aprendo a usar o piloto?",
    answer:
      "O onboarding e a disponibilidade de acesso serão informados quando o piloto estiver homologado. Hoje não há conta ativa nem treinamento operacional anunciado.",
  },
  {
    question: "Como são tratados segurança e dados pessoais?",
    answer:
      "Consulte a Política de Privacidade para o texto vigente. O isolamento, a retenção e os fornecedores do ambiente de piloto precisam de validação técnica antes de qualquer uso real.",
  },
];

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function AjudaPage() {
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeSearch(query);
  const filteredTopics = topics.filter(({ question, answer }) =>
    normalizeSearch(`${question} ${answer}`).includes(normalizedQuery),
  );

  return (
    <PublicPageShell>
      <main className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[.65fr_1.35fr] lg:px-8 lg:py-28">
        <div className="max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
            Central de ajuda
          </p>
          <h1 className="dz-display-title mt-4 font-semibold text-[#10263a]">
            Informações do piloto.
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Respostas sobre o estágio atual, as áreas planejadas e as integrações.
          </p>
          <div className="mt-8 flex flex-col gap-4 text-sm">
            <Link
              to="/privacidade"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#173b59] underline underline-offset-4"
            >
              Política de Privacidade <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              to="/termos"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#173b59] underline underline-offset-4"
            >
              Termos de Uso <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <a
              href="https://github.com/LMPrado-DZ23/juridico-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#173b59] underline underline-offset-4"
            >
              GitHub do projeto <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href="https://dz23juridico.com.br/ajuda"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#173b59] underline underline-offset-4"
            >
              Site · Central de ajuda <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div>
          <label htmlFor="help-search" className="mb-2 block text-sm font-semibold text-[#10263a]">
            Buscar na central de ajuda
          </label>
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: upload, MFA, privacidade"
            className="mb-3 min-h-11 w-full border border-slate-400 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          />
          <p className="mb-3 text-sm text-slate-600" aria-live="polite">
            {filteredTopics.length === 0
              ? "Nenhuma resposta encontrada. Tente outro termo."
              : `${filteredTopics.length} ${filteredTopics.length === 1 ? "resposta encontrada" : "respostas encontradas"}`}
          </p>
          {filteredTopics.length === 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mb-4 min-h-11 text-sm font-semibold text-[#173b59] underline focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Limpar busca
            </button>
          )}
          <div className="border-t border-slate-300">
            {filteredTopics.map(({ question, answer }) => (
              <details key={question} className="group border-b border-slate-300 py-5">
                <summary className="cursor-pointer list-none text-base font-semibold text-[#10263a] marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-lg">
                  <span className="flex items-center justify-between gap-5">
                    {question}
                    <ChevronRight
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 transition-transform group-open:rotate-90"
                    />
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl pr-8 text-sm leading-6 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
