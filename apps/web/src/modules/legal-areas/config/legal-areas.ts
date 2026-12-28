export type LegalAreaStatus = "piloto" | "planejada";

export type LegalAreaId =
  | "civel-consumo-jec"
  | "trabalhista"
  | "previdenciario"
  | "tributario"
  | "empresarial"
  | "familia-sucessoes"
  | "criminal"
  | "ambiental"
  | "administrativo-regulatorio"
  | "eleitoral"
  | "imobiliario"
  | "propriedade-intelectual"
  | "compliance-lgpd"
  | "recuperacao-falencia";

export interface LegalAreaDefinition {
  id: LegalAreaId;
  name: string;
  family: string;
  summary: string;
  status: LegalAreaStatus;
  capabilities: string[];
}

/**
 * Catálogo canônico de especialidades do produto.
 *
 * O catálogo descreve a visão de cobertura do DZ23. Ele não libera rotas,
 * permissões ou integrações; a operação continua condicionada aos contratos
 * e homologações de cada fatia.
 */
export const LEGAL_AREA_CATALOG: readonly LegalAreaDefinition[] = [
  {
    id: "civel-consumo-jec",
    name: "Cível, consumo e JEC",
    family: "Contencioso cível",
    summary: "Inventário de autos, evidências, pesquisa e produção assistida para o piloto.",
    status: "piloto",
    capabilities: ["Processos e prazos", "Evidências", "Pesquisa jurídica", "Peças com revisão"],
  },
  {
    id: "trabalhista",
    name: "Trabalhista",
    family: "Contencioso especializado",
    summary:
      "Estrutura para demandas individuais e coletivas, com trilhas próprias de fatos e provas.",
    status: "planejada",
    capabilities: ["Linha do tempo laboral", "Verbas e pedidos", "Provas documentais"],
  },
  {
    id: "previdenciario",
    name: "Previdenciário",
    family: "Contencioso especializado",
    summary:
      "Cobertura planejada para benefícios, vínculos, perícias e requisitos administrativos.",
    status: "planejada",
    capabilities: ["Histórico contributivo", "Perícia", "Requerimentos administrativos"],
  },
  {
    id: "tributario",
    name: "Tributário",
    family: "Público e empresarial",
    summary: "Estrutura planejada para obrigações, autos fiscais, teses e acompanhamento de risco.",
    status: "planejada",
    capabilities: ["Autos fiscais", "Obrigações", "Teses e precedentes"],
  },
  {
    id: "empresarial",
    name: "Empresarial e societário",
    family: "Empresarial",
    summary: "Contexto planejado para governança, sociedades, disputas e documentos empresariais.",
    status: "planejada",
    capabilities: ["Societário", "Governança", "Disputas empresariais"],
  },
  {
    id: "familia-sucessoes",
    name: "Família e sucessões",
    family: "Pessoa e patrimônio",
    summary: "Estrutura planejada para casos sensíveis, patrimônio, guarda, alimentos e sucessões.",
    status: "planejada",
    capabilities: ["Partes e vínculos", "Patrimônio", "Documentos sensíveis"],
  },
  {
    id: "criminal",
    name: "Criminal e atuação criminalista",
    family: "Contencioso especializado",
    summary: "Cobertura planejada para inquéritos, processos criminais, provas e atos processuais.",
    status: "planejada",
    capabilities: ["Linha do tempo", "Provas", "Atos processuais"],
  },
  {
    id: "ambiental",
    name: "Ambiental",
    family: "Público e regulatório",
    summary: "Estrutura planejada para licenciamento, responsabilização e obrigações ambientais.",
    status: "planejada",
    capabilities: ["Licenciamento", "Obrigações", "Evidências técnicas"],
  },
  {
    id: "administrativo-regulatorio",
    name: "Administrativo e regulatório",
    family: "Público e regulatório",
    summary:
      "Contexto planejado para relações com o poder público, agências e processos administrativos.",
    status: "planejada",
    capabilities: ["Processos administrativos", "Normas", "Prazos regulatórios"],
  },
  {
    id: "eleitoral",
    name: "Eleitoral",
    family: "Público e regulatório",
    summary: "Estrutura planejada para calendário, prestação de contas e demandas eleitorais.",
    status: "planejada",
    capabilities: ["Calendário eleitoral", "Prestação de contas", "Normas aplicáveis"],
  },
  {
    id: "imobiliario",
    name: "Imobiliário",
    family: "Pessoa e patrimônio",
    summary:
      "Cobertura planejada para contratos, locações, incorporações e conflitos imobiliários.",
    status: "planejada",
    capabilities: ["Contratos", "Matrículas e documentos", "Obrigações"],
  },
  {
    id: "propriedade-intelectual",
    name: "Propriedade intelectual",
    family: "Empresarial",
    summary: "Estrutura planejada para ativos intelectuais, licenças, marcas e disputas.",
    status: "planejada",
    capabilities: ["Ativos e registros", "Licenças", "Evidências de uso"],
  },
  {
    id: "compliance-lgpd",
    name: "Compliance, privacidade e LGPD",
    family: "Consultivo e governança",
    summary: "Contexto planejado para riscos, controles, incidentes e direitos dos titulares.",
    status: "planejada",
    capabilities: ["Riscos e controles", "Incidentes", "Direitos do titular"],
  },
  {
    id: "recuperacao-falencia",
    name: "Recuperação judicial e falência",
    family: "Empresarial",
    summary:
      "Estrutura planejada para credores, habilitações, assembleias e acompanhamento processual.",
    status: "planejada",
    capabilities: ["Credores", "Habilitações", "Assembleias"],
  },
] as const;

export const PILOT_LEGAL_AREA_ID: LegalAreaId = "civel-consumo-jec";

export const getLegalArea = (id: LegalAreaId) => LEGAL_AREA_CATALOG.find((area) => area.id === id);

export const getLegalAreaStatusLabel = (status: LegalAreaStatus) =>
  status === "piloto" ? "Área do piloto" : "Planejada";
