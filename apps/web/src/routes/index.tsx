import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bot,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FileText,
  FolderKanban,
  History,
  LockKeyhole,
  Menu,
  MessagesSquare,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { LegalAreaCatalog } from "@/modules/legal-areas/components/LegalAreaCatalog";
import { PlatformShowcase } from "@/components/landing/PlatformShowcase";
import { InstallApp } from "@/components/landing/InstallApp";

const SITE_URL = "https://www.dz23juridico.com.br";

const perguntasFrequentes = [
  {
    pergunta: "Quem revisa as minutas?",
    resposta: "O advogado deve revisar e aprovar a minuta antes de qualquer uso.",
  },
  {
    pergunta: "A IA pode errar citações?",
    resposta: "Sim. Confira as fontes e a pertinência de cada citação antes de utilizar o texto.",
  },
  {
    pergunta: "Quanto custa a plataforma?",
    resposta:
      "Os preços estão em definição. Consulte a página de planos para acompanhar a disponibilidade.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { name: "robots", content: "index, follow" },
      { title: "DZ23 Jurídico.IA — Inteligência jurídica para decisões fundamentadas" },
      {
        name: "description",
        content:
          "Uma plataforma multiespecialidade para organizar processos, analisar evidências e comparar estratégias jurídicas com inteligência multi-IA e revisão humana.",
      },
      {
        property: "og:title",
        content: "DZ23 Jurídico.IA — Inteligência jurídica para decisões fundamentadas",
      },
      {
        property: "og:description",
        content:
          "Uma plataforma multiespecialidade para organizar processos, analisar evidências e comparar estratégias jurídicas com inteligência multi-IA e revisão humana.",
      },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "DZ23 Jurídico.IA" },
      { name: "twitter:description", content: "Inteligência jurídica com revisão humana." },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "DZ23 Jurídico.IA",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          url: SITE_URL,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: perguntasFrequentes.map(({ pergunta, resposta }) => ({
            "@type": "Question",
            name: pergunta,
            acceptedAnswer: { "@type": "Answer", text: resposta },
          })),
        }),
      },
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
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const links = [
    ["Plataforma", "#plataforma"],
    ["Debate multi-IA", "#debate"],
    ["Governança", "#governanca"],
    ["Áreas jurídicas", "#areas-juridicas"],
    ["Piloto", "#piloto"],
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-[#d9dee5] bg-[#f7f5f1]">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="#conteudo-principal" className="flex items-center gap-3 text-[#10263a]">
          <img
            src="/dz23-juridico-logo.webp"
            alt="DZ23 Jurídico.IA"
            className="h-12 w-auto max-w-[240px] object-contain object-left"
          />
        </a>
        <nav aria-label="Navegação principal" className="hidden items-center gap-7 lg:flex">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-sm text-[#415166] transition hover:text-[#10263a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f7f5f1]"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/auth/login"
            className="px-3 py-2 text-sm text-[#415166] hover:text-[#10263a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f7f5f1]"
          >
            Entrar
          </Link>
          <Button asChild className="bg-[#10263a] text-white hover:bg-[#173b59]">
            <Link to="/auth/register">
              Solicitar demonstração <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          className="rounded-md p-2 text-[#10263a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f7f5f1] lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="menu-mobile"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navegação principal móvel"
          className="border-t border-[#d9dee5] px-5 py-4 lg:hidden"
        >
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block py-3 text-sm text-[#415166] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
            >
              {label}
            </a>
          ))}
          <Link
            to="/auth/register"
            className="mt-2 block rounded-md bg-[#10263a] px-4 py-3 text-center text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f5f1]"
          >
            Solicitar demonstração
          </Link>
        </nav>
      )}
    </header>
  );
}

function CasePreview() {
  const rows = [
    ["Contrato principal", "Confirmado", "text-emerald-300"],
    ["Laudo técnico", "Revisão pendente", "text-amber-300"],
    ["Citação jurisprudencial", "Fonte a validar", "text-sky-300"],
  ];
  return (
    <div className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
      <div className="relative overflow-hidden border border-[#27445c] bg-[#102b43]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center border border-violet-300/30 text-violet-300">
              <FolderKanban className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Caso demonstrativo · 0000-00</p>
              <p className="text-[10px] text-slate-400">Inventário de autos e estratégia</p>
            </div>
          </div>
          <span className="border border-amber-300/40 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-amber-300">
            Sintético
          </span>
        </div>
        <div className="grid grid-cols-1 gap-0 sm:grid-cols-[128px_1fr] lg:grid-cols-[150px_1fr]">
          <aside className="flex flex-wrap gap-1 bg-[#091b2b] p-3 sm:block sm:border-r sm:border-white/10 sm:p-4">
            <p className="mb-1 w-full text-[9px] font-bold uppercase tracking-widest text-slate-400 sm:mb-3">
              No caso
            </p>
            {(
              [
                [FileText, "Documentos", "24"],
                [Search, "Evidências", "18"],
                [MessagesSquare, "Debate", "04"],
                [History, "Histórico", ""],
              ] as Array<[LucideIcon, string, string]>
            ).map(([Icon, label, count]) => (
              <div
                key={label as string}
                className={`flex items-center gap-2 px-2 py-2 text-[11px] sm:mb-2 ${label === "Evidências" ? "bg-violet-500/15 font-semibold text-violet-200" : "text-slate-400"}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                <span className="text-[10px] text-slate-400 sm:ml-auto">{count}</span>
              </div>
            ))}
          </aside>
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  Matriz de evidências
                </p>
                <p className="mt-1 text-sm font-semibold text-white">Pontos para revisão</p>
              </div>
              <span className="text-[10px] text-violet-300">62% inventariado</span>
            </div>
            <div className="h-1.5 overflow-hidden bg-white/10">
              <div className="h-full w-[62%] bg-violet-400" />
            </div>
            <div className="space-y-2">
              {rows.map(([name, status, color]) => (
                <div
                  key={name}
                  className="flex flex-col items-start gap-1 border border-white/10 bg-white/[.03] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="flex items-center gap-2 text-[11px] text-slate-200">
                    <FileCheck2 className="h-3.5 w-3.5 text-slate-400" />
                    {name}
                  </span>
                  <span className={`text-[10px] ${color}`}>{status}</span>
                </div>
              ))}
            </div>
            <div className="border border-violet-300/40 bg-violet-400/10 p-3">
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold text-violet-200">
                <Sparkles className="h-3.5 w-3.5" />
                Sugestão da Sofia IA
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300">
                Priorizar a validação da fonte antes de comparar as teses.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-amber-200">
              <LockKeyhole className="h-3.5 w-3.5" />
              Inventário incompleto: ação sensível bloqueada
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-right text-[10px] text-[#526174]">
        Prévia visual · serviços ainda não homologados
      </p>
    </div>
  );
}

function Hero() {
  return (
    <section className="overflow-hidden border-b border-[#d9dee5] bg-[#f7f5f1] text-[#10263a]">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 lg:grid-cols-[.88fr_1.12fr] lg:px-8 lg:pb-28 lg:pt-24">
        <div>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-[4.2rem]">
            Inteligência jurídica para decisões{" "}
            <span className="text-[#5a43bd]">fundamentadas.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#415166] sm:text-lg">
            Uma base comum para diferentes especialidades do setor jurídico, começando pelo piloto
            cível, consumo e JEC, com inteligência multi-IA e revisão humana.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="bg-[#10263a] text-white hover:bg-[#173b59]">
              <Link to="/auth/register">
                Solicitar demonstração <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <a
              href="#plataforma"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#9aa6b4] px-5 text-sm font-medium text-[#10263a] transition hover:bg-[#e9edf0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
            >
              Conhecer a plataforma <ChevronRight className="ml-1 h-4 w-4" />
            </a>
          </div>
          <p className="mt-6 max-w-md text-xs leading-5 text-[#526174]">
            Em implantação. A disponibilidade de serviços e integrações depende de homologação e
            configuração do ambiente.
          </p>
        </div>
        <div className="border border-[#d9dee5] bg-[#e8edf2] p-3 sm:p-5 lg:p-6">
          <CasePreview />
        </div>
      </div>
      <div className="border-t border-[#d9dee5]">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-10 gap-y-3 px-5 py-5 text-xs text-[#526174] lg:px-8">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#5a43bd]" />
            Revisão humana por padrão
          </span>
          <span className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[#5a43bd]" />
            Governança por tenant
          </span>
          <span className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#5a43bd]" />
            Evidências rastreáveis
          </span>
        </div>
      </div>
    </section>
  );
}

function PlatformSection() {
  return (
    <section id="plataforma" className="bg-[#f5f7fb] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#10263a] sm:text-4xl">
            Do documento à decisão, com contexto.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Uma camada de inteligência para o trabalho jurídico cotidiano, sem ocultar incertezas
            nem substituir o julgamento profissional.
          </p>
        </div>
        <div className="mt-14">
          <PlatformShowcase />
        </div>
        <figure className="mt-16 grid overflow-hidden border border-slate-200 bg-white lg:grid-cols-2">
          <img
            src="/dz23-juridico-hero-office.webp"
            alt="Mesa de trabalho jurídico com autos, pasta e computador em um escritório contemporâneo"
            width="1536"
            height="1024"
            loading="lazy"
            className="h-full max-h-[420px] w-full object-cover"
          />
          <figcaption className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#5a43bd]">
              Fluxo de trabalho jurídico
            </p>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#10263a]">
              Dos autos à revisão do advogado
            </h3>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              A proposta conecta documentos, fontes e versões para apoiar a análise de cada caso. A
              disponibilidade de cada etapa depende da homologação dos serviços.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function DebateSection() {
  const roles = [
    ["Defesa", "Constrói a tese a partir dos elementos disponíveis."],
    ["Crítico", "Procura lacunas, contradições e riscos."],
    ["Avaliador", "Compara argumentos e explicita critérios."],
    ["Auditor", "Verifica rastreabilidade, fontes e limites."],
  ];
  return (
    <section id="debate" className="bg-[#0c2236] py-24 text-white lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
        <div>
          <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
            Perspectivas diferentes. Uma decisão mais consciente.
          </h2>
          <p className="mt-5 max-w-md leading-7 text-slate-300">
            A Sala de Debate organiza papéis complementares para que o advogado compare caminhos,
            questione premissas e aprove a próxima ação.
          </p>
          <div className="mt-8 flex items-center gap-3 border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-slate-300">
            <Bot className="h-5 w-5 shrink-0 text-violet-300" />A intervenção humana permanece
            visível e necessária.
          </div>
        </div>
        <div className="border border-white/10 bg-[#071827] p-5 sm:p-7">
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-5">
            {roles.map(([role]) => (
              <span key={role} className="border border-white/10 px-3 py-2 text-xs text-slate-300">
                {role}
              </span>
            ))}
          </div>
          <div className="mt-6 space-y-4">
            {roles.slice(0, 3).map(([role, text], i) => (
              <div key={role} className="flex gap-4">
                <span
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-violet-400" : i === 1 ? "bg-amber-300" : "bg-sky-300"}`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">{role}</p>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">
                      dado sintético
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{text}</p>
                </div>
              </div>
            ))}
            <div className="border border-violet-300/40 bg-violet-400/10 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-violet-200">
                Intervenção do advogado
              </p>
              <p className="mt-2 text-sm text-slate-200">
                “Solicito validar a fonte antes de considerar este argumento.”
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function GovernanceSection() {
  return (
    <section id="governanca" className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[#10263a] sm:text-4xl">
              Inteligência com limites claros.
            </h2>
            <p className="mt-5 max-w-lg leading-7 text-slate-600">
              Identidade autenticada, permissões preservadas, contexto separado por tenant e ações
              sensíveis condicionadas à revisão.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {(
                [
                  [LockKeyhole, "Acesso controlado", "Permissões por papel e tenant."],
                  [Network, "MCP Universal", "Integração planejada com Claude e Codex."],
                  [History, "Trilha de auditoria", "Decisões e evidências rastreáveis."],
                  [ShieldCheck, "Privacidade", "Minimização e tratamento responsável."],
                ] as Array<[LucideIcon, string, string]>
              ).map(([Icon, title, text]) => (
                <div key={title as string} className="border-t border-slate-200 pt-4">
                  <Icon className="h-5 w-5 text-violet-600" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold text-[#10263a]">{title as string}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{text as string}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="border border-slate-200 bg-[#f5f7fb] p-7 lg:p-10">
            <div className="flex items-center gap-3">
              <Network className="h-6 w-6 text-violet-600" />
              <h3 className="text-xl font-semibold text-[#10263a]">MCP Universal</h3>
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-600">
              Uma camada planejada para conectar ferramentas autorizadas ao contexto jurídico, com
              escopo por tenant e validação de cada ação.
            </p>
            <div className="mt-7 space-y-3">
              {["Claude", "Codex"].map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-between border-b border-slate-200 py-3 text-sm"
                >
                  <span className="font-medium text-[#10263a]">{name}</span>
                  <span className="border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    Planejado
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs leading-5 text-slate-600">
              Não declaramos conexão operacional enquanto o backend e os controles correspondentes
              não estiverem validados.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function LegalAreasSection() {
  return (
    <section id="areas-juridicas" className="bg-[#f5f7fb] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-[#10263a] sm:text-4xl">
              Uma arquitetura para todas as áreas jurídicas.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-600">
              O mesmo núcleo de identidade, evidências, documentos e governança evolui por
              especialidade. O piloto está identificado; as demais áreas entram por homologação, sem
              promessas de disponibilidade antecipada.
            </p>
          </div>
          <Link
            to="/areas-juridicas"
            className="inline-flex shrink-0 items-center text-sm font-semibold text-[#173b59] hover:text-violet-700"
          >
            Ver catálogo completo <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <div className="mt-12">
          <LegalAreaCatalog compact limit={6} />
        </div>
      </div>
    </section>
  );
}

function PilotSection() {
  return (
    <section id="piloto" className="bg-[#071827] py-20 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:flex-row sm:items-center lg:px-8">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">
            Veja se o DZ23 se encaixa no seu fluxo.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            O projeto está em implantação. Escopo, disponibilidade e serviços são definidos antes da
            ativação.
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Sob consulta · sem preços ou resultados inventados
          </p>
        </div>
        <Button asChild size="lg" className="shrink-0 bg-violet-600 text-white hover:bg-violet-500">
          <Link to="/auth/register">
            Solicitar acesso ao piloto <ArrowUpRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-10 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <img
          src="/dz23-juridico-logo.webp"
          alt="DZ23 Jurídico.IA"
          className="h-12 w-auto max-w-[240px] object-contain object-left"
        />
        <p>© 2026 DZ23 Jurídico.IA · Projeto em implantação</p>
        <div className="flex gap-5">
          <Link to="/ajuda" className="hover:text-[#10263a]">
            Central de Ajuda
          </Link>
          <Link to="/privacidade" className="hover:text-[#10263a]">
            Privacidade
          </Link>
          <Link to="/termos" className="hover:text-[#10263a]">
            Termos
          </Link>
        </div>
      </div>
    </footer>
  );
}

function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-slate-900">
      <a
        href="#conteudo-principal"
        className="absolute left-4 top-4 z-[60] -translate-y-[200%] rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white focus:translate-y-0"
      >
        Pular para o conteúdo principal
      </a>
      <Header />
      <main id="conteudo-principal" tabIndex={-1} className="outline-none">
        <Hero />
        <PlatformSection />
        <DebateSection />
        <GovernanceSection />
        <LegalAreasSection />
        <InstallApp />
        <section className="mx-auto max-w-4xl px-5 py-16">
          <h2 className="text-3xl font-semibold">Perguntas frequentes</h2>
          {perguntasFrequentes.map(({ pergunta, resposta }) => (
            <details key={pergunta} className="border-b border-slate-200 py-4">
              <summary className="cursor-pointer font-medium">{pergunta}</summary>
              <p className="mt-2 text-slate-600">{resposta}</p>
            </details>
          ))}
          <Link to="/planos" className="mt-4 inline-block underline">
            Consultar planos
          </Link>
        </section>
        <PilotSection />
      </main>
      <Footer />
    </div>
  );
}
