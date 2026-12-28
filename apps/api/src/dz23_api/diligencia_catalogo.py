"""Catálogo de referências para diligências. Não executa chamadas nem concede acesso."""

from dataclasses import dataclass
from enum import StrEnum
from types import MappingProxyType
from typing import Final


class EstadoConector(StrEnum):
    ACTIVE = "ACTIVE"
    NEEDS_KEY = "NEEDS_KEY"
    NEEDS_AGREEMENT = "NEEDS_AGREEMENT"
    NOT_CONFIGURED = "NOT_CONFIGURED"


class TipoConector(StrEnum):
    PUBLICO = "PUBLICO"
    COMUNITARIO = "COMUNITARIO"
    COMERCIAL = "COMERCIAL"
    RESTRITO = "RESTRITO"
    PLATAFORMA_PRIVADA = "PLATAFORMA_PRIVADA"


class CategoriaConector(StrEnum):
    DILIGENCIA = "DILIGENCIA"
    LIVROS_DOUTRINA_ARTIGOS = "LIVROS_DOUTRINA_ARTIGOS"


@dataclass(frozen=True, slots=True)
class Conector:
    id: str
    nome: str
    tipo: TipoConector
    documentacao_url: str
    descricao: str
    exige_credencial: bool = False
    exige_acordo: bool = False
    categoria: CategoriaConector = CategoriaConector.DILIGENCIA

    @property
    def estado_inicial(self) -> EstadoConector:
        """Estado sem configuração ou teste. ACTIVE exige prova externa ao catálogo."""
        if self.exige_acordo:
            return EstadoConector.NEEDS_AGREEMENT
        if self.exige_credencial:
            return EstadoConector.NEEDS_KEY
        return EstadoConector.NOT_CONFIGURED


# URLs de documentação ou páginas institucionais, jamais destinos de execução.
# A implementação de execução deve validar seus próprios destinos e autorizações.
CATALOGO: Final[tuple[Conector, ...]] = (
    Conector(
        "datajud_cnj",
        "DataJud / CNJ",
        TipoConector.PUBLICO,
        "https://datajud-wiki.cnj.jus.br/api-publica/acesso/",
        "Metadados processuais públicos. Uso comercial condicionado à autorização escrita.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "cnj_sgt",
        "Sistema de Gestão de Tabelas / CNJ",
        TipoConector.PUBLICO,
        "https://www.cnj.jus.br/sgt/infWebService.php",
        "Tabelas processuais unificadas.",
    ),
    Conector(
        "querido_diario",
        "Querido Diário",
        TipoConector.COMUNITARIO,
        "https://docs.queridodiario.ok.org.br/pt-br/latest/utilizando/api-publica.html",
        "Pesquisa de diários oficiais municipais.",
    ),
    Conector(
        "imprensa_nacional_dou",
        "Imprensa Nacional / DOU",
        TipoConector.PUBLICO,
        "https://www.gov.br/imprensanacional/pt-br/acesso-a-informacao/dados-abertos",
        "Referência de dados abertos do Diário Oficial da União.",
    ),
    Conector(
        "portal_transparencia_cgu",
        "Portal da Transparência / CGU",
        TipoConector.PUBLICO,
        "https://api.portaldatransparencia.gov.br/swagger-ui/index.html",
        "Dados de transparência do Governo Federal.",
        exige_credencial=True,
    ),
    Conector(
        "dados_gov_br",
        "Portal de Dados Abertos",
        TipoConector.PUBLICO,
        "https://dados.gov.br/swagger-ui/index.html",
        "Catálogo de conjuntos de dados governamentais.",
    ),
    Conector(
        "conecta_gov_br",
        "Conecta gov.br",
        TipoConector.RESTRITO,
        "https://www.gov.br/governodigital/pt-br/infraestrutura-nacional-de-dados/"
        "interoperabilidade/conecta-gov.br/quero-acessar-as-apis-do-conecta",
        "Interoperabilidade governamental sujeita à adesão e autorização.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "camara_dados_abertos",
        "Dados Abertos da Câmara",
        TipoConector.PUBLICO,
        "https://dadosabertos.camara.leg.br/swagger/api.html",
        "Informações legislativas da Câmara dos Deputados.",
    ),
    Conector(
        "senado_dados_abertos",
        "Dados Abertos do Senado",
        TipoConector.PUBLICO,
        "https://legis.senado.leg.br/dadosabertos/api-docs/swagger-ui/index.html",
        "Informações legislativas do Senado e do Congresso.",
    ),
    Conector(
        "lexml_br",
        "LexML Brasil",
        TipoConector.PUBLICO,
        "https://projeto.lexml.gov.br/faq",
        "Referências de legislação, jurisprudência e proposições.",
    ),
    Conector(
        "receita_cnpj_publico",
        "Receita Federal / CNPJ público",
        TipoConector.PUBLICO,
        "https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/dados-abertos/cadastros",
        "Cadastro público de CNPJ. Confirmar a modalidade de acesso antes de integrar.",
    ),
    Conector(
        "brasil_api",
        "BrasilAPI",
        TipoConector.COMUNITARIO,
        "https://brasilapi.com.br/docs",
        "Serviços comunitários de dados brasileiros.",
    ),
    Conector(
        "viacep",
        "ViaCEP",
        TipoConector.COMUNITARIO,
        "https://viacep.com.br/",
        "Consulta de endereços por CEP, sujeita a limites de uso.",
    ),
    Conector(
        "ibge_localidades",
        "IBGE / Localidades",
        TipoConector.PUBLICO,
        "https://servicodados.ibge.gov.br/api/docs/",
        "Referência ao serviço de dados do IBGE para localidades.",
    ),
    Conector(
        "escavador",
        "Escavador",
        TipoConector.COMERCIAL,
        "https://api.escavador.com/v2/docs/",
        "API comercial de dados jurídicos.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "judit",
        "Judit",
        TipoConector.COMERCIAL,
        "https://docs.judit.io/introduction/introduction",
        "API comercial de dados processuais.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "digesto_jusbrasil",
        "Digesto / Jusbrasil",
        TipoConector.COMERCIAL,
        "https://github.com/jusbrasil/op-cliente",
        "Referência comercial. Confirmar produto e documentação técnica com o fornecedor.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "infosimples",
        "Infosimples",
        TipoConector.COMERCIAL,
        "https://infosimples.com/consultas/",
        "Catálogo comercial de automação de consultas.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "serpro_dataprev_conecta",
        "Serpro / Dataprev / Conecta",
        TipoConector.COMERCIAL,
        "https://www.serpro.gov.br/menu/noticias/noticias-2026/conecta-gov-integracao-de-dados/",
        "Referência institucional. Confirmar serviço, elegibilidade e contrato específico.",
        exige_credencial=True,
        exige_acordo=True,
    ),
    Conector(
        "google_books",
        "Google Books",
        TipoConector.PLATAFORMA_PRIVADA,
        "https://developers.google.com/books/docs/v1/using",
        "Pesquisa de metadados de livros. A API requer identificação por chave ou token.",
        exige_credencial=True,
        categoria=CategoriaConector.LIVROS_DOUTRINA_ARTIGOS,
    ),
    Conector(
        "open_library",
        "Open Library",
        TipoConector.COMUNITARIO,
        "https://openlibrary.org/developers/api",
        "Pesquisa de obras e edições no catálogo público.",
        categoria=CategoriaConector.LIVROS_DOUTRINA_ARTIGOS,
    ),
    Conector(
        "openalex",
        "OpenAlex",
        TipoConector.COMUNITARIO,
        "https://help.openalex.org/api/authentication/",
        "Metadados acadêmicos. Consultas básicas permitem acesso sem chave, com limites.",
        categoria=CategoriaConector.LIVROS_DOUTRINA_ARTIGOS,
    ),
    Conector(
        "crossref",
        "Crossref",
        TipoConector.COMUNITARIO,
        "https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/",
        "Metadados bibliográficos e DOI pela API pública.",
        categoria=CategoriaConector.LIVROS_DOUTRINA_ARTIGOS,
    ),
)

_POR_ID: Final = MappingProxyType({conector.id: conector for conector in CATALOGO})


def obter_conector(id_conector: str) -> Conector | None:
    """Obtém somente identificadores conhecidos, sem aceitar URLs de execução."""
    return _POR_ID.get(id_conector)
