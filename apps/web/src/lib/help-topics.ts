type HelpTopic = {
  id: string;
  category: string;
  title: string;
  answer: string;
  link?: "/demo" | "/piloto" | "/precos" | "/privacidade" | "/termos";
};

export const helpTopics: readonly HelpTopic[] = [
  {
    id: "inicio",
    category: "Primeiros passos",
    title: "Como começar o primeiro caso?",
    answer:
      "O fluxo previsto começa com a criação do caso, segue pelo envio dos autos e pela conferência do inventário. O acesso depende da liberação do piloto. Não envie documentos reais na demonstração.",
    link: "/piloto",
  },
  {
    id: "lista",
    category: "Telas do piloto",
    title: "Lista de casos",
    answer:
      "A tela prevista reúne casos, filtros por status, prazo e responsável e o andamento do processamento. Uma lista vazia pode indicar que ainda não há casos disponíveis.",
  },
  {
    id: "caso",
    category: "Telas do piloto",
    title: "Caso em visão dividida",
    answer:
      "A visão prevista apresenta os autos ao lado da ficha, das provas e das fontes. Confira avisos de documentos incompletos e de reconhecimento de texto com baixa confiança.",
  },
  {
    id: "inventario",
    category: "Telas do piloto",
    title: "Upload e inventário",
    answer:
      "O inventário previsto organiza arquivos e páginas e informa o andamento do envio. Em caso de interrupção ou cota atingida, confira o estado dos arquivos antes de tentar novamente.",
  },
  {
    id: "provas",
    category: "Telas do piloto",
    title: "Matriz de provas",
    answer:
      "A matriz prevista relaciona alegações, provas, estados e justificativas. Quando faltar prova ou houver contradição, confira os documentos de origem.",
  },
  {
    id: "debate",
    category: "Telas do piloto",
    title: "Sala de debate",
    answer:
      "O debate previsto organiza papéis, rodadas e objeções. Confira limites de custo e eventuais falhas de provedores. A decisão permanece com o profissional.",
    link: "/demo",
  },
  {
    id: "editor",
    category: "Telas do piloto",
    title: "Editor de minuta",
    answer:
      "O editor previsto reúne o texto e suas referências. Confira cada fonte e os avisos de citação bloqueada ou liberação pendente antes de usar a minuta.",
  },
  {
    id: "aprovacao",
    category: "Telas do piloto",
    title: "Fila de aprovação",
    answer:
      "A fila prevista apresenta a versão e a trilha de deliberação para revisão. Uma edição pode invalidar a aprovação anterior e exigir nova conferência.",
  },
  {
    id: "admin",
    category: "Telas do piloto",
    title: "Painel do administrador",
    answer:
      "O painel previsto reúne usuários, papéis, provedores, cotas e custos. A disponibilidade de ações depende das permissões da empresa.",
  },
  {
    id: "auditoria",
    category: "Telas do piloto",
    title: "Auditoria",
    answer:
      "A tela prevista permite consultar a trilha de ações com filtros e exportação conforme as permissões. Confira o contexto e a versão antes de interpretar um registro.",
  },
  {
    id: "citacoes",
    category: "Perguntas frequentes",
    title: "A IA pode errar citações?",
    answer:
      "Sim. Confira a existência, a origem e o contexto de cada referência. A demonstração usa um caso sintético e não comprova a validação de citações em produção.",
    link: "/demo",
  },
  {
    id: "revisao",
    category: "Perguntas frequentes",
    title: "Quem aprova a peça?",
    answer:
      "A revisão e a decisão cabem ao profissional autorizado. Uma sugestão de IA exige conferência das fontes e do conteúdo.",
  },
  {
    id: "custo",
    category: "Perguntas frequentes",
    title: "Quanto custa?",
    answer:
      "Os preços estão em definição. Consulte a página de preços para informações disponíveis.",
    link: "/precos",
  },
  {
    id: "sigilo",
    category: "Segurança e LGPD",
    title: "Como tratar sigilo profissional e dados pessoais?",
    answer:
      "Evite compartilhar dados de clientes na demonstração ou em canais públicos. Avalie a base legal, a necessidade de acesso e as obrigações de sigilo antes de enviar documentos.",
    link: "/privacidade",
  },
  {
    id: "dados",
    category: "Segurança e LGPD",
    title: "Onde ficam os dados e quem pode acessá-los?",
    answer:
      "As condições de tratamento e acesso devem ser confirmadas para o ambiente contratado. O isolamento por empresa é um requisito do produto e depende de verificação no ambiente.",
    link: "/privacidade",
  },
  {
    id: "direitos",
    category: "Segurança e LGPD",
    title: "Como exercer direitos de privacidade?",
    answer:
      "Consulte a política de privacidade para identificar o canal e as orientações disponíveis para titulares.",
    link: "/privacidade",
  },
];

export function normalizeHelpSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function searchHelpTopics(value: string): readonly HelpTopic[] {
  const words = normalizeHelpSearch(value).split(/\s+/).filter(Boolean);
  return helpTopics.filter((topic) => {
    const content = normalizeHelpSearch(`${topic.title} ${topic.category} ${topic.answer}`);
    return words.every((word) => content.includes(word));
  });
}
