import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

const siteUrl = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/ajuda")({
  head: () => ({
    meta: [
      { title: "Central de Ajuda — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Guia público do piloto, perguntas frequentes e orientações sobre segurança e privacidade.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Central de Ajuda — DZ23 Jurídico.IA" },
      { property: "og:url", content: `${siteUrl}/ajuda` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${siteUrl}/ajuda` }],
  }),
  component: AjudaPage,
});

const sections = [
  {
    title: "Guia das telas do piloto",
    items: [
      [
        "Lista de casos",
        "Consulte os filtros por situação, prazo e responsável quando houver acesso autorizado. A lista não garante que os autos estejam completos.",
      ],
      [
        "Ficha do caso",
        "Reúna o contexto do caso e confira as informações disponíveis nos documentos. Verifique a origem antes de usar os dados.",
      ],
      [
        "Upload e inventário",
        "Acompanhe arquivos e páginas recebidos quando o envio estiver disponível. Confira falhas e pendências antes de seguir.",
      ],
      [
        "Matriz de provas",
        "Diferencie fatos documentados, alegados, inferidos, contraditórios e ausentes. Confira documento e página com o original.",
      ],
      [
        "Sala de debate",
        "Acompanhe as perspectivas de Defesa, Crítico, Avaliador e Auditor quando a análise estiver habilitada. As conclusões exigem revisão profissional.",
      ],
      [
        "Editor de minuta",
        "Revise o texto e suas referências antes de encaminhar para aprovação. Uma minuta exige validação jurídica humana.",
      ],
      [
        "Fila de aprovação",
        "Confira a versão submetida e a decisão registrada. A aprovação depende de permissão e dos controles exigidos pelo ambiente.",
      ],
      [
        "Painel administrativo",
        "Consulte as opções disponíveis para o escritório conforme seu papel. Alterações dependem de autorização.",
      ],
      [
        "Auditoria",
        "Consulte os eventos disponíveis conforme sua permissão. A trilha ajuda a acompanhar ações registradas no ambiente.",
      ],
    ],
  },
  {
    title: "Primeiros passos",
    items: [
      [
        "Como começar?",
        "Consulte a página do piloto para conhecer o escopo. O acesso operacional depende de liberação e identidade autorizada.",
      ],
      [
        "Qual é a sequência de uso?",
        "Após obter acesso, localize um caso, confira a ficha e o inventário, revise provas e referências e encaminhe a minuta para aprovação quando os recursos estiverem habilitados.",
      ],
      [
        "O que fazer se faltar um documento?",
        "Confira o inventário e as pendências. Evite concluir a análise enquanto a documentação necessária estiver incompleta.",
      ],
    ],
  },
  {
    title: "Perguntas frequentes",
    items: [
      [
        "A IA substitui o advogado?",
        "A análise e as minutas exigem revisão profissional. Confira fatos, fontes e conclusões antes de qualquer uso.",
      ],
      [
        "A demonstração usa processos reais?",
        "A demonstração pública usa conteúdo fictício e não consulta autos reais.",
      ],
      [
        "Posso usar todas as integrações?",
        "A disponibilidade depende do ambiente, das permissões e da homologação. Consulte o responsável pelo piloto antes de contar com uma integração.",
      ],
      [
        "Quais áreas fazem parte do piloto?",
        "Cível, consumo e JEC estão identificadas no escopo do piloto. Outras áreas dependem de expansão.",
      ],
      [
        "Quanto custa e como contrato?",
        "Consulte Planos para as condições publicadas. A contratação e a ativação dependem de confirmação.",
      ],
      [
        "Por que não vejo uma tela?",
        "O acesso pode depender do papel e da empresa associados à identidade autenticada. Confirme suas permissões com o administrador do escritório.",
      ],
    ],
  },
  {
    title: "Segurança e LGPD",
    items: [
      [
        "Como proteger dados pessoais?",
        "Use apenas o ambiente autorizado e compartilhe o mínimo necessário. Evite inserir dados de clientes na demonstração pública ou nesta busca.",
      ],
      [
        "Como consultar a política de privacidade?",
        "A Política de Privacidade descreve o tratamento de dados informado para o serviço. Consulte também o responsável pelo escritório sobre o ambiente contratado.",
      ],
      [
        "Os dados ficam isolados por escritório?",
        "O acesso deve respeitar a identidade e a empresa autorizada. A validação do isolamento e das condições de tratamento deve ocorrer antes do uso com dados reais.",
      ],
      [
        "O que fazer diante de um incidente?",
        "Interrompa o compartilhamento e comunique o responsável por segurança ou privacidade do escritório pelos canais autorizados. Preserve as informações necessárias à apuração.",
      ],
    ],
  },
];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function AjudaPage() {
  const [query, setQuery] = useState("");
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const results = sections
    .map((section) => ({
      ...section,
      items: section.items.filter(([question, answer]) => {
        const text = normalize(`${section.title} ${question} ${answer}`);
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((section) => section.items.length > 0);
  const count = results.reduce((total, section) => total + section.items.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-300 bg-white">
        <nav
          aria-label="Navegação pública"
          className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 px-5 py-3 sm:px-8"
        >
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-semibold text-[#173b59] underline"
          >
            Início
          </Link>
          <Link to="/planos" className="inline-flex min-h-11 items-center text-[#173b59] underline">
            Planos
          </Link>
          <span aria-current="page" className="inline-flex min-h-11 items-center font-semibold">
            Ajuda
          </span>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
        <p className="text-sm font-semibold text-blue-700">DZ23 Jurídico.IA</p>
        <h1 className="dz-display-title mt-3 font-semibold text-[#10263a]">Central de Ajuda</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-700">
          Encontre orientações sobre as telas do piloto, primeiros passos e privacidade. A
          disponibilidade dos recursos depende do ambiente e das permissões.
        </p>
        <nav aria-label="Informações relacionadas" className="mt-4 flex flex-wrap gap-x-6">
          <Link
            to="/privacidade"
            className="inline-flex min-h-11 items-center text-[#173b59] underline"
          >
            Política de Privacidade
          </Link>
          <Link to="/termos" className="inline-flex min-h-11 items-center text-[#173b59] underline">
            Termos de Uso
          </Link>
          <Link to="/planos" className="inline-flex min-h-11 items-center text-[#173b59] underline">
            Planos
          </Link>
        </nav>
        <div role="search" className="mt-8">
          <label htmlFor="help-search" className="mb-2 block font-semibold text-[#10263a]">
            Buscar na ajuda
          </label>
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: inventário, aprovação, LGPD"
            className="min-h-11 w-full border border-slate-500 bg-white px-3 text-[#10263a] focus-visible:outline-2 focus-visible:outline-blue-700"
          />
          <p role="status" className="mt-3 text-sm text-slate-700">
            {count === 0
              ? "Nenhum resultado. Tente outros termos."
              : `${count} ${count === 1 ? "resposta encontrada" : "respostas encontradas"}`}
          </p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="min-h-11 font-semibold text-[#173b59] underline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              Limpar busca
            </button>
          )}
        </div>
        {results.map(({ title, items }) => (
          <section key={title} className="mt-10">
            <h2 className="border-b border-slate-400 pb-3 text-xl font-semibold text-[#10263a]">
              {title}
            </h2>
            {items.map(([question, answer]) => (
              <details key={question} className="border-b border-slate-300 py-2">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#10263a] focus-visible:outline-2 focus-visible:outline-blue-700">
                  {question}
                </summary>
                <p className="pb-3 text-base leading-7 text-slate-700">{answer}</p>
              </details>
            ))}
          </section>
        ))}
      </main>
    </div>
  );
}
