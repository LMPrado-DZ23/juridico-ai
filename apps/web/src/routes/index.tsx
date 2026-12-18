import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  ShieldCheck,
  Bot,
  FileText,
  Search,
  Library,
  FolderKanban,
  Check,
  Menu,
  X,
  MessagesSquare,
  FileCheck2,
  ClipboardList,
  History,
  Plug,
  Coins,
  Lock,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DZ23 Jurídico.IA — Inteligência Artificial para Advogados no Brasil" },
      {
        name: "description",
        content:
          "Autos, inventário, debate multi-IA, minutas com decisão humana, validação de citações, auditoria e central MCP em uma plataforma para escritórios de advocacia.",
      },
      {
        property: "og:title",
        content: "DZ23 Jurídico.IA — Inteligência Artificial para Advogados no Brasil",
      },
      {
        property: "og:description",
        content:
          "Autos, debate multi-IA, minutas com decisão humana, validação de citações e auditoria em uma plataforma para escritórios modernos.",
      },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "DZ23 Jurídico.IA — IA para Advogados" },
      {
        name: "twitter:description",
        content: "Autos, debate multi-IA e minutas com decisão humana.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DZ23 Jurídico.IA",
          url: SITE_URL,
        }),
      },
    ],
  }),
  component: LandingPage,
});

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-indigo-600" aria-hidden="true" />
          <span className="text-xl font-bold tracking-tight text-slate-900">DZ23 Jurídico.IA</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Recursos
          </a>
          <a
            href="#fluxo"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Como funciona
          </a>
          <a
            href="#disponibilidade"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Disponibilidade
          </a>
          <a
            href="#pricing"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Planos
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link to="/auth/login">Entrar</Link>
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" asChild>
            <Link to="/auth/register">Criar acesso</Link>
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div id="mobile-nav" className="md:hidden border-b bg-white p-4 space-y-4">
          <nav className="flex flex-col gap-4">
            <a
              href="#features"
              className="text-sm font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Recursos
            </a>
            <a href="#fluxo" className="text-sm font-medium" onClick={() => setIsMenuOpen(false)}>
              Como funciona
            </a>
            <a
              href="#disponibilidade"
              className="text-sm font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Disponibilidade
            </a>
            <a href="#pricing" className="text-sm font-medium" onClick={() => setIsMenuOpen(false)}>
              Planos
            </a>
            <hr />
            <Link to="/auth/login" className="text-sm font-medium">
              Entrar
            </Link>
            <Link to="/auth/register" className="text-sm font-medium text-indigo-600">
              Criar acesso
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-white pt-16 pb-24 lg:pt-32">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-8 border border-indigo-100">
            <Bot className="h-4 w-4" aria-hidden="true" />
            Autos, debate multi-IA e minutas com decisão humana
          </div>
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 mb-6">
            IA jurídica com revisão humana
          </h1>
          <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-2xl mx-auto">
            Uma proposta de trabalho para escritórios que precisam organizar autos, evidências,
            citações e minutas em um fluxo com revisão humana. Os recursos dependem da implantação e
            dos serviços autorizados para cada conta.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="h-12 px-8 text-base bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto"
              asChild
            >
              <Link to="/auth/register">Criar acesso</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-8 text-base w-full sm:w-auto"
              asChild
            >
              <a href="#pricing">Ver Planos</a>
            </Button>
          </div>
          <p className="mt-6 text-sm text-slate-500">
            Aprovação e exportação são sempre decididas por um advogado. A plataforma não aprova
            sozinha.
          </p>
        </div>
      </div>
      {/* Decorative background element */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-3xl opacity-50" />
      </div>
    </section>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Card className="border-none shadow-sm hover:shadow-md transition-shadow bg-slate-50">
      <CardHeader>
        <div className="w-12 h-12 rounded-lg bg-indigo-600 flex items-center justify-center mb-4 shadow-inner">
          <Icon className="h-6 w-6 text-white" aria-hidden="true" />
        </div>
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}

function Features() {
  const features = [
    {
      icon: FolderKanban,
      title: "Autos e inventário",
      description:
        "Ficha do processo em tela dividida, visualizador com página sob demanda e inventário por arquivo e por página, com aviso quando os autos estão incompletos.",
    },
    {
      icon: MessagesSquare,
      title: "Sala de debate multi-IA",
      description:
        "Defesa, Crítico, Avaliador e Auditor em provedores distintos, com teto de rodadas e de custo, modelo solicitado e modelo retornado visíveis e intervenção humana registrada.",
    },
    {
      icon: FileText,
      title: "Minutas com decisão humana",
      description:
        "Estados de rascunho, em revisão, devolvido, aprovado e exportado, fila de aprovação do revisor, comparação de versões e manifesto da versão aprovada.",
    },
    {
      icon: FileCheck2,
      title: "Validação de citações",
      description:
        "Cada citação tem estado definido pelo validador — confirmada, substituível, forçada, inexistente, revogada, contraditória, indisponível ou não confirmada — e o efeito na exportação é explícito.",
    },
    {
      icon: ClipboardList,
      title: "Matriz de provas",
      description:
        "Alegação × prova com estados documentado, alegado, inferido, contraditório e ausente, com justificativa, fonte, página e versão.",
    },
    {
      icon: Search,
      title: "Pesquisa jurídica",
      description:
        "Busca de legislação e precedentes com filtros de tribunal, data, vigência e fonte, e indicação de cobertura e escopo efetivo da busca.",
    },
    {
      icon: History,
      title: "Auditoria e privacidade",
      description:
        "Trilha somente leitura e filtrável, evidência de integridade, solicitações de titulares com eliminação bloqueada sob retenção e registro de finalidade, bases legais e suboperadores.",
    },
    {
      icon: Plug,
      title: "Central MCP",
      description:
        "MCP operacional e tenant-scoped: a IA executa ferramentas de leitura e escrita controlada dentro dos escopos da empresa autenticada, com expiração, revogação, idempotência e histórico — sem aprovação em nome de humano.",
    },
    {
      icon: Coins,
      title: "Custos separados",
      description:
        "Painel por caso, usuário e empresa, com faixas de páginas e custo medido separado do estimado. Nenhum valor de acordo é gerado por modelo.",
    },
    {
      icon: Bot,
      title: "Sofia Jurídica IA",
      description:
        "Assistente para estratégia, contratos e consulta jurídica, com histórico de conversa e contexto do escritório.",
    },
    {
      icon: Library,
      title: "Biblioteca jurídica",
      description:
        "Legislação, súmulas e teses fixadas reunidas em um só lugar, com a fonte de cada item.",
    },
    {
      icon: Lock,
      title: "Isolamento por empresa",
      description:
        "A empresa vem da identidade autenticada. Dados de outra empresa não são acessíveis, e a tela não aceita empresa escolhida por parâmetro.",
    },
  ];

  return (
    <section id="features" className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Recursos previstos</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Recursos previstos para o piloto web. A disponibilidade pode variar conforme a
            implantação e a configuração da conta.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <FeatureCard key={i} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Fluxo() {
  const passos = [
    {
      titulo: "1. Envio e inventário",
      texto:
        "Os autos são enviados por partes, com progresso, pausa e retomada. O inventário mostra o que foi aceito, o que falhou e o que ainda está pendente.",
    },
    {
      titulo: "2. Leitura, provas e debate",
      texto:
        "As peças viram trechos com página e versão. A matriz de provas e o debate entre agentes trabalham sobre esses trechos, com custo limitado.",
    },
    {
      titulo: "3. Minuta em revisão",
      texto:
        "A minuta chega à fila do revisor com a versão exata, o hash do texto, os vínculos de citação, a alçada e as teses descartadas.",
    },
    {
      titulo: "4. Decisão do advogado",
      texto:
        "A aprovação exige advogado identificado, evento de MFA recente e validação no servidor. Se a minuta mudar depois de aprovada, a aprovação anterior perde validade.",
    },
  ];

  return (
    <section id="fluxo" className="py-24 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Como funciona</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            O fluxo termina sempre em uma decisão humana registrada, com trilha e manifesto da
            versão.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {passos.map((p, i) => (
            <Card key={i} className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-900">{p.titulo}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm leading-relaxed">{p.texto}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Disponibilidade() {
  const itens = [
    "Leitura das páginas dos autos, OCR e busca textual dependem do serviço de processamento.",
    "Debate entre agentes, aprovação de minuta e exportação dependem do serviço de minuta e do gateway de IA.",
    "Trilha de auditoria assinada, cópia imutável e âncora externa dependem do backend de auditoria.",
    "Conexões MCP ativas dependem do servidor MCP; a central só mostra conexão quando ela está configurada e testada.",
  ];

  return (
    <section id="disponibilidade" className="py-20 bg-white">
      <div className="container mx-auto px-4 max-w-3xl">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Disponibilidade</h2>
        <p className="text-slate-600 mb-6 leading-relaxed">
          Parte dos recursos está em implantação. Quando o serviço necessário não responde, a tela
          mostra indisponibilidade e bloqueia a ação sensível — nada é simulado nem apresentado como
          concluído.
        </p>
        <ul className="space-y-3">
          {itens.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
              <Check className="h-5 w-5 text-indigo-600 shrink-0" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PricingCard({
  title,
  price,
  features,
  highlighted = false,
}: {
  title: string;
  price: string;
  features: string[];
  highlighted?: boolean;
}) {
  return (
    <Card
      className={
        highlighted
          ? "relative flex flex-col border-2 border-indigo-600 shadow-xl scale-105 z-10"
          : "relative flex flex-col border-slate-200"
      }
    >
      {highlighted && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">
          MAIS POPULAR
        </div>
      )}
      <CardHeader className="text-center">
        <CardTitle className="text-lg font-bold text-slate-900">{title}</CardTitle>
        <div className="mt-4 flex items-baseline justify-center gap-1">
          <span className="text-4xl font-extrabold tracking-tight">
            {price === "Sob consulta" ? price : `R$ ${price}`}
          </span>
          {price !== "Sob consulta" && <span className="text-slate-500 text-sm">/mês</span>}
        </div>
        <p className="mt-2 text-xs text-slate-500">Valor demonstrativo</p>
      </CardHeader>
      <CardContent className="flex-grow">
        <ul className="space-y-4">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
              <Check className="h-5 w-5 text-indigo-600 shrink-0" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button
          className={
            highlighted ? "w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white" : "w-full h-11"
          }
          variant={highlighted ? "default" : "outline"}
          asChild
        >
          <Link to="/auth/register">Solicitar participação no piloto</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Planos e disponibilidade</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Os planos, limites e preços ainda não são publicados nesta página. Fale com a equipe
            para entender a disponibilidade e as condições aplicáveis à sua conta.
          </p>
        </div>
        <div className="mx-auto max-w-2xl">
          <PricingCard
            title="Piloto e contratação"
            price="Sob consulta"
            features={[
              "Escopo e disponibilidade definidos na contratação",
              "Limites e serviços informados antes da ativação",
              "Recursos sujeitos à implantação e aos serviços autorizados",
              "Revisão humana nas decisões sensíveis",
            ]}
          />
        </div>
        <p className="mt-10 text-center text-sm text-slate-500">
          Nenhum preço ou franquia é publicado nesta página. Não há oferta automática de teste
          gratuito.
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-white border-t py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-600" aria-hidden="true" />
            <span className="font-bold text-slate-900">DZ23 Jurídico.IA</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 DZ23 Jurídico.IA — Todos os direitos reservados
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/privacidade"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              Privacidade
            </Link>
            <Link to="/termos" className="text-slate-600 hover:text-slate-900 transition-colors">
              Termos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function LandingPage() {
  const navigate = useNavigate();

  // Redireciona quem já tem sessão sem bloquear a renderização pública da página.
  useEffect(() => {
    let ativo = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (ativo && data.session) {
          navigate({ to: "/dashboard" });
        }
      })
      .catch(() => {
        /* sem sessão ou serviço indisponível: a página pública continua visível */
      });
    return () => {
      ativo = false;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Pular para o conteúdo principal
      </a>
      <Header />
      <main id="conteudo-principal" tabIndex={-1} className="outline-none">
        <Hero />
        <Features />
        <Fluxo />
        <Disponibilidade />
        <Pricing />
      </main>
      <Footer />
    </div>
  );
}
