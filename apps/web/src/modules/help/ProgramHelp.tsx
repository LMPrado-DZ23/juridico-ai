import { useId, useState } from "react";

type HelpTopic = {
  id: string;
  title: string;
  steps: string[];
  keywords: string;
};

const sections: { title: string; topics: HelpTopic[] }[] = [
  {
    title: "Primeiro caso",
    topics: [
      {
        id: "enviar-autos",
        title: "Enviar os autos",
        keywords: "upload arquivo pdf documento caso",
        steps: [
          "Abra o caso correto e procure a opção de envio dos autos.",
          "Confira o arquivo e acompanhe o estado do envio. Se houver interrupção, verifique se o programa oferece retomada antes de reenviar.",
        ],
      },
      {
        id: "inventario",
        title: "Entender o inventário",
        keywords: "arquivos páginas leitura inventário",
        steps: [
          "Confira a lista de arquivos e o estado de leitura de cada página.",
          "Abra a página de origem quando disponível. Uma página pendente ou ilegível precisa de conferência humana.",
        ],
      },
      {
        id: "pagina-ilegivel",
        title: "Conferir página ilegível",
        keywords: "ocr imagem pdf protegido senha",
        steps: [
          "Verifique se a página está legível no arquivo original.",
          "Se o PDF estiver protegido ou a imagem estiver ruim, solicite uma cópia autorizada e legível. Preserve o original.",
        ],
      },
    ],
  },
  {
    title: "IA",
    topics: [
      {
        id: "ligar-ia",
        title: "Ligar uma IA",
        keywords: "chatgpt claude chave provedor conexão",
        steps: [
          "Na configuração de IA, confira quais conexões estão disponíveis e autorizadas para sua conta.",
          "Antes de conectar, leia as condições de tratamento dos dados. Se a opção estiver indisponível, procure o administrador.",
        ],
      },
      {
        id: "cota",
        title: "Gastar menos cota",
        keywords: "custo gastos limite modelo consumo",
        steps: [
          "Confira os limites e as opções de modelo disponíveis para a tarefa.",
          "Revise o pedido antes de repetir uma execução. Uma nova chamada pode consumir mais cota.",
        ],
      },
      {
        id: "duas-ias",
        title: "Por que pedir duas IAs",
        keywords: "debate análise argumentos",
        steps: [
          "Quando o debate estiver disponível, compare os argumentos e suas fontes.",
          "A decisão e a revisão permanecem com o advogado. Confira as referências antes de usar o resultado.",
        ],
      },
    ],
  },
  {
    title: "Peça",
    topics: [
      {
        id: "citacao",
        title: "Resolver citação presa",
        keywords: "jurisprudência fonte referência validação",
        steps: [
          "Abra a referência indicada e confira a fonte oficial.",
          "Se a fonte não puder ser confirmada, mantenha a citação pendente de revisão.",
        ],
      },
      {
        id: "aprovar",
        title: "Aprovar com segundo fator",
        keywords: "revisão versão segurança autenticação",
        steps: [
          "Abra a versão exata da peça e confira o conteúdo e as fontes.",
          "Se a aprovação estiver disponível para seu papel, siga a confirmação solicitada. Se perder o segundo fator, procure a recuperação autorizada.",
        ],
      },
      {
        id: "dividir-pdf",
        title: "Dividir o PDF",
        keywords: "arquivo tamanho páginas envio",
        steps: [
          "Use uma ferramenta local autorizada para separar uma cópia do PDF em intervalos de páginas.",
          "Confira a ordem e a integridade das partes antes do envio. Guarde o arquivo original.",
        ],
      },
    ],
  },
  {
    title: "Segurança",
    topics: [
      {
        id: "restaurar",
        title: "Trazer a cópia de volta",
        keywords: "backup restauração recuperar",
        steps: [
          "Localize a cópia autorizada e confira a data antes de iniciar a restauração.",
          "Siga o procedimento de restauração do programa quando disponível. Preserve os dados atuais até confirmar a recuperação.",
        ],
      },
      {
        id: "trocar-computador",
        title: "Trocar de computador",
        keywords: "migração licença instalação",
        steps: [
          "Confira a cópia de segurança e os requisitos do computador de destino.",
          "Peça ao administrador o procedimento autorizado de instalação e recuperação.",
        ],
      },
      {
        id: "perdi-celular",
        title: "Perdi o celular",
        keywords: "segundo fator códigos reserva acesso senha",
        steps: [
          "Procure seus códigos de reserva em local seguro.",
          "Se não tiver acesso a eles, solicite a recuperação ao administrador pelo procedimento autorizado. Nunca compartilhe sua senha ou códigos.",
        ],
      },
    ],
  },
];

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function ProgramHelp() {
  const baseId = useId();
  const [query, setQuery] = useState("");
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [showSupport, setShowSupport] = useState(false);
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const matches = sections
    .map((section) => ({
      ...section,
      topics: section.topics.filter((topic) => {
        const text = normalize(
          [section.title, topic.title, topic.keywords, ...topic.steps].join(" "),
        );
        return terms.every((term) => text.includes(term));
      }),
    }))
    .filter((section) => section.topics.length > 0);
  const count = matches.reduce((total, section) => total + section.topics.length, 0);

  return (
    <section className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6" aria-labelledby={baseId + "-title"}>
      <header className="space-y-2 border-b border-border pb-5">
        <h1 id={baseId + "-title"} className="font-serif text-3xl font-semibold">
          Como podemos ajudar?
        </h1>
        <p className="text-sm text-muted-foreground">
          Consulte orientações locais, disponíveis sem conexão.
        </p>
      </header>
      <div className="space-y-2">
        <label htmlFor={baseId + "-search"} className="block font-medium">
          Buscar na ajuda
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id={baseId + "-search"}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpenTopic(null);
            }}
            className="min-h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOpenTopic(null);
              }}
              className="min-h-11 rounded-md border border-border px-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              Limpar busca
            </button>
          )}
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {count} {count === 1 ? "tópico encontrado" : "tópicos encontrados"}
        </p>
      </div>
      {count === 0 && <p>Nenhum tópico encontrado. Tente outros termos ou limpe a busca.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {matches.map((section) => (
          <section
            key={section.title}
            className="space-y-2 rounded-md border border-border bg-card p-4"
          >
            <h2 className="font-serif text-xl font-semibold">{section.title}</h2>
            <ul>
              {section.topics.map((topic) => {
                const expanded = openTopic === topic.id;
                const panelId = baseId + "-" + topic.id;
                return (
                  <li key={topic.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => setOpenTopic(expanded ? null : topic.id)}
                      className="min-h-11 w-full rounded-sm text-left font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {topic.title}
                    </button>
                    <ol
                      id={panelId}
                      hidden={!expanded}
                      className="list-decimal space-y-2 pb-4 pl-6 text-sm"
                    >
                      {topic.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <section className="space-y-3 rounded-md border border-border p-4">
        <h2 className="font-serif text-xl font-semibold">Suporte</h2>
        <p className="text-sm text-muted-foreground">
          Confira quais informações técnicas podem ser solicitadas ao suporte.
        </p>
        <button
          type="button"
          aria-expanded={showSupport}
          aria-controls={baseId + "-support"}
          onClick={() => setShowSupport(!showSupport)}
          className="min-h-11 rounded-md border border-border px-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          Ver orientações de suporte
        </button>
        <div id={baseId + "-support"} hidden={!showSupport} className="space-y-2 text-sm">
          <p>
            Se precisar de ajuda, anote a versão do programa, a mensagem de erro sem dados pessoais
            e o espaço livre em disco.
          </p>
          <p>
            Revise as informações antes de compartilhá-las pelo canal autorizado do escritório. Esta
            tela não envia dados.
          </p>
        </div>
      </section>
    </section>
  );
}
