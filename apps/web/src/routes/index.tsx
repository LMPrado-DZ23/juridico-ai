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
  Search,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlatformGrid, PlatformShowcase } from "@/components/landing/PlatformShowcase";
import { PublicFooter } from "@/components/public/PublicFooter";
import "./public-site.css";

const SITE_URL = "https://dz23juridico.com.br";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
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
  const [hydrated, setHydrated] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const desktopStart = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    setHydrated(true);
    const desktop = window.matchMedia("(min-width: 80rem)");
    const closeOnDesktop = () => {
      if (!desktop.matches || !menu.current?.open) return;
      menu.current.close();
      desktopStart.current?.focus();
    };
    closeOnDesktop();
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  const links = [
    ["Plataforma", "#plataforma"],
    ["Como funciona", "#como-funciona"],
    ["Segurança", "#governanca"],
    ["Áreas", "#areas-juridicas"],
  ];
  const pageLinks = [
    ["/precos", "Preços"],
    ["/ajuda", "Ajuda"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-[#d9dee5] bg-[#f7f5f1]">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 lg:px-8">
        <a href="/" className="shrink-0">
          <img
            src="/dz23-brand.svg"
            alt="DZ23 Jurídico.IA"
            width={800}
            height={253}
            className="h-10 w-auto max-w-[150px] object-contain sm:max-w-[200px]"
          />
        </a>
        <nav aria-label="Navegação principal" className="hidden items-center gap-3 xl:flex">
          {links.map(([label, href]) => (
            <a
              key={href}
              ref={href === "#plataforma" ? desktopStart : undefined}
              href={href}
              className="inline-flex min-h-11 items-center px-2 text-sm text-[#415166] hover:underline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {label}
            </a>
          ))}
          {pageLinks.map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className="inline-flex min-h-11 items-center px-2 text-sm text-[#415166] hover:underline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 xl:flex">
          <Link
            to="/auth/login"
            className="inline-flex min-h-11 items-center px-3 text-sm hover:underline"
          >
            Entrar
          </Link>
          <Link
            to="/piloto"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#10263a] px-4 text-sm font-semibold text-white hover:bg-[#173b59]"
          >
            Solicitar acesso ao piloto <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => menu.current?.showModal()}
          disabled={!hydrated}
          aria-haspopup="dialog"
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-md text-[#10263a] focus-visible:outline-2 focus-visible:outline-blue-700 xl:hidden"
          aria-label="Abrir menu"
        >
          <Menu aria-hidden="true" />
        </button>
      </div>
      <dialog
        ref={menu}
        aria-label="Menu do site"
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-[#f7f5f1] p-5 text-[#10263a] backdrop:bg-[#071827]/60"
      >
        <div className="mx-auto max-w-lg">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Navegação</span>
            <button
              type="button"
              onClick={() => menu.current?.close()}
              className="grid min-h-12 min-w-12 place-items-center focus-visible:outline-2 focus-visible:outline-blue-700"
              aria-label="Fechar menu"
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Navegação principal móvel" className="mt-5 grid">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => menu.current?.close()}
                className="flex min-h-12 items-center border-b border-slate-300 px-2"
              >
                {label}
              </a>
            ))}
            {pageLinks.map(([to, label]) => (
              <Link
                key={to}
                to={to}
                onClick={() => menu.current?.close()}
                className="flex min-h-12 items-center border-b border-slate-300 px-2"
              >
                {label}
              </Link>
            ))}
            <Link
              to="/auth/login"
              onClick={() => menu.current?.close()}
              className="flex min-h-12 items-center border-b border-slate-300 px-2"
            >
              Entrar
            </Link>
            <Link
              to="/piloto"
              onClick={() => menu.current?.close()}
              className="mt-5 flex min-h-12 items-center justify-center rounded-md bg-[#10263a] px-4 font-semibold text-white"
            >
              Solicitar acesso ao piloto
            </Link>
          </nav>
        </div>
      </dialog>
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
            <span className="grid h-8 w-8 place-items-center border border-blue-300/30 text-blue-300">
              <FolderKanban className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Exemplo · caso sintético</p>
              <p className="text-xs text-slate-400">Inventário de autos e estratégia</p>
            </div>
          </div>
          <span className="border border-sky-300/40 px-2 py-1 text-xs font-bold uppercase tracking-widest text-sky-300">
            Exemplo
          </span>
        </div>
        <div className="grid grid-cols-1 gap-0 sm:grid-cols-[128px_1fr] lg:grid-cols-[150px_1fr]">
          <aside className="flex flex-wrap gap-1 bg-[#091b2b] p-3 sm:block sm:border-r sm:border-white/10 sm:p-4">
            <p className="mb-1 w-full text-xs font-bold uppercase tracking-widest text-slate-400 sm:mb-3">
              No caso
            </p>
            {(
              [
                [FileText, "Documentos", ""],
                [Search, "Evidências", ""],
                [MessagesSquare, "Debate", ""],
                [History, "Histórico", ""],
              ] as Array<[LucideIcon, string, string]>
            ).map(([Icon, label, count]) => (
              <div
                key={label as string}
                className={`flex items-center gap-2 px-2 py-2 text-xs sm:mb-2 ${label === "Evidências" ? "bg-blue-500/15 font-semibold text-blue-200" : "text-slate-400"}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                <span className="text-xs text-slate-400 sm:ml-auto">{count}</span>
              </div>
            ))}
          </aside>
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400">
                  Matriz de evidências
                </p>
                <p className="mt-1 text-sm font-semibold text-white">Pontos para revisão</p>
              </div>
              <span className="text-xs text-blue-300">Inventário em revisão</span>
            </div>
            <div className="space-y-2">
              {rows.map(([name, status, color]) => (
                <div
                  key={name}
                  className="flex flex-col items-start gap-1 border border-white/10 bg-white/[.03] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="flex items-center gap-2 text-xs text-slate-200">
                    <FileCheck2 className="h-3.5 w-3.5 text-slate-400" />
                    {name}
                  </span>
                  <span className={`text-xs ${color}`}>{status}</span>
                </div>
              ))}
            </div>
            <div className="border border-blue-300/40 bg-blue-400/10 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-200">
                <Sparkles className="h-3.5 w-3.5" />
                Sugestão da Sofia IA
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Priorizar a validação da fonte antes de comparar as teses.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-amber-200">
              <LockKeyhole className="h-3.5 w-3.5" />
              Inventário incompleto: ação sensível bloqueada
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-right text-sm text-[#526174]">
        Exemplo visual · serviços em homologação
      </p>
    </div>
  );
}

function Hero() {
  return (
    <section className="overflow-hidden border-b border-[#d9dee5] bg-[#f7f5f1] text-[#10263a]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 pt-16 lg:grid-cols-2 lg:px-8 lg:pb-28 lg:pt-24">
        <div>
          <h1 className="max-w-2xl font-serif text-[clamp(2.5rem,3.8vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
            Inteligência jurídica para decisões{" "}
            <span className="text-[#10263a]">fundamentadas.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#415166] sm:text-lg">
            Organize autos, compare evidências e revise estratégias com apoio de IA para o
            contencioso cível, de consumo e de juizados.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="min-h-12 rounded-md bg-[#10263a] text-white hover:bg-[#173b59]"
            >
              <Link to="/piloto">
                Solicitar acesso ao piloto <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <a
              href="/demo"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#9aa6b4] px-5 text-sm font-medium text-[#10263a] transition hover:bg-[#e9edf0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Ver demonstração <ChevronRight className="ml-1 h-4 w-4" />
            </a>
          </div>
          <p className="mt-6 max-w-md text-sm leading-6 text-[#526174]">
            Em implantação. A disponibilidade de serviços e integrações depende de homologação e
            configuração do ambiente.
          </p>
        </div>
        <div className="border border-[#d9dee5] bg-[#e8edf2] p-3 sm:p-5 lg:p-6">
          <CasePreview />
        </div>
      </div>
      <div className="border-t border-[#d9dee5]">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-10 gap-y-3 px-5 py-5 text-sm text-[#526174] lg:px-8">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#10263a]" />
            Revisão humana por padrão
          </span>
          <span className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[#10263a]" />
            Acesso por escritório
          </span>
          <span className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#10263a]" />
            Evidências rastreáveis
          </span>
        </div>
      </div>
    </section>
  );
}

function PlatformSection() {
  return (
    <section id="plataforma" className="bg-[#f5f7fb] py-12 lg:py-20">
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
        <div className="mt-8 space-y-8">
          <PlatformGrid />
          <PlatformShowcase />
        </div>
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
    <section id="debate" className="bg-[#0c2236] py-12 text-white lg:py-20">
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
            <Bot className="h-5 w-5 shrink-0 text-blue-300" />A intervenção humana permanece visível
            e necessária.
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
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-blue-400" : i === 1 ? "bg-amber-300" : "bg-sky-300"}`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">{role}</p>
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      dado sintético
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{text}</p>
                </div>
              </div>
            ))}
            <div className="border border-blue-300/40 bg-blue-400/10 p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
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
    <section id="governanca" className="bg-white py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold text-[#10263a] sm:text-4xl">
          Segurança e revisão humana
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          O projeto prevê acesso por escritório, registro de decisões e revisão profissional. A
          disponibilidade desses controles depende da homologação do ambiente.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {[
            [
              LockKeyhole,
              "Acesso por escritório",
              "Permissões devem ser verificadas a cada acesso.",
            ],
            [History, "Registro de decisões", "A origem e a autoria devem acompanhar as revisões."],
            [
              ShieldCheck,
              "Privacidade",
              "Consulte a política para conhecer o tratamento de dados.",
            ],
          ].map(([Icon, title, text]) => {
            const Symbol = Icon as LucideIcon;
            return (
              <div key={String(title)} className="border-t border-slate-300 pt-4">
                <Symbol aria-hidden="true" className="h-5 w-5 text-[#173b59]" />
                <h3 className="mt-2 font-semibold">{String(title)}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{String(text)}</p>
              </div>
            );
          })}
        </div>
        <Link
          to="/privacidade"
          className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-[#173b59] underline"
        >
          Política de Privacidade
        </Link>
      </div>
    </section>
  );
}

function LegalAreasSection() {
  return (
    <section id="areas-juridicas" className="bg-[#f7f5f1] py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold text-[#10263a] sm:text-4xl">
          Para quem é
        </h2>
        <article className="mt-6 max-w-3xl rounded-lg border border-slate-300 bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#173b59]">
            Escopo do piloto
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-[#10263a]">Cível, consumo e JEC</h3>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Para escritórios de contencioso que precisam organizar autos e revisar evidências. A
            ativação depende da homologação.
          </p>
        </article>
        <p className="mt-5 text-sm leading-6 text-slate-600">
          <strong>Próximas áreas</strong> · Trabalhista, previdenciário, tributário e outras
          especialidades estão em planejamento.
        </p>
        <Link
          to="/areas-juridicas"
          className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#173b59] underline"
        >
          Ver catálogo completo
        </Link>
      </div>
    </section>
  );
}

function ProblemSection() {
  const problems = [
    [
      FolderKanban,
      "Autos extensos",
      "Encontrar documentos e trechos relevantes pode exigir várias leituras.",
    ],
    [
      FileCheck2,
      "Citações a conferir",
      "Uma referência precisa ser verificada na fonte e no contexto.",
    ],
    [
      History,
      "Prazos apertados",
      "A organização do material ajuda a concentrar a revisão no que importa.",
    ],
  ] as const;
  return (
    <section aria-labelledby="problema" className="bg-white py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 id="problema" className="font-serif text-3xl font-semibold text-[#10263a] sm:text-4xl">
          O problema
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {problems.map(([Icon, title, description]) => (
            <article key={title} className="border-t border-slate-300 pt-4">
              <Icon aria-hidden="true" className="h-5 w-5 text-[#173b59]" />
              <h3 className="mt-2 text-lg font-semibold text-[#10263a]">{title}</h3>
              <p className="mt-2 text-base leading-7 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkFlowSection() {
  const steps = [
    ["Enviar os autos", "Reunir documentos do caso para análise.", "autos"],
    ["Organizar evidências", "Conferir o inventário e a origem dos trechos.", "evidencias"],
    ["Comparar perspectivas", "Examinar argumentos e objeções com apoio de IA.", "debate"],
    ["Revisar e aprovar", "O advogado confere as fontes e decide a próxima ação.", "minutas"],
  ];
  return (
    <section id="como-funciona" className="bg-white py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold text-[#10263a] sm:text-4xl">
          Como funciona
        </h2>
        <p className="mt-3 text-base text-slate-600">
          Fluxo previsto para o piloto, sujeito à homologação dos serviços.
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text, preview], index) => (
            <li key={title} className="rounded-lg border border-slate-300 p-5">
              <span className="text-sm font-bold text-[#173b59]">0{index + 1}</span>
              <h3 className="mt-3 text-lg font-semibold text-[#10263a]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              <figure className="mt-4">
                <img
                  src={`/workflow/${preview}.png`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-contain"
                />
                <figcaption className="mt-1 text-xs text-slate-600">Exemplo ilustrativo</figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function StatusSection() {
  return (
    <section className="bg-white py-12 lg:py-20" aria-labelledby="estado-produto">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2
          id="estado-produto"
          className="font-serif text-3xl font-semibold text-[#10263a] sm:text-4xl"
        >
          O que está disponível e o que está planejado
        </h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="p-3">Recurso</th>
                <th className="p-3">Situação</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Demonstração pública", "Exemplo interativo com dados sintéticos"],
                ["Fluxo do piloto", "Em implantação · disponibilidade a confirmar"],
                ["Outras especialidades", "Planejadas · sem data definida"],
              ].map(([name, status]) => (
                <tr key={name} className="border-b border-slate-200">
                  <th scope="row" className="p-3 font-semibold">
                    {name}
                  </th>
                  <td className="p-3 text-slate-600">{status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function QuestionsSection() {
  const questions = [
    ["Quem aprova a peça?", "A revisão e a decisão final cabem ao profissional autorizado."],
    [
      "A IA pode errar citações?",
      "Sim. Confira a fonte, a vigência e o contexto antes de usar uma referência.",
    ],
    [
      "Como funciona a privacidade?",
      "Consulte a Política de Privacidade e o canal do titular antes de compartilhar dados.",
    ],
    [
      "Quais áreas fazem parte do piloto?",
      "Cível, consumo e JEC compõem o escopo previsto. A disponibilidade será confirmada antes da ativação.",
    ],
    ["Quanto custa?", "Os preços e limites estão em definição e serão informados na contratação."],
    [
      "Onde ficam os dados?",
      "A localização e os serviços aplicáveis devem ser confirmados na contratação e na homologação do ambiente.",
    ],
  ];
  return (
    <section id="perguntas" className="bg-[#f7f5f1] py-12 lg:py-20">
      <div className="mx-auto max-w-3xl px-5">
        <h2 className="font-serif text-3xl font-semibold text-[#10263a] sm:text-4xl">
          Perguntas frequentes
        </h2>
        <div className="mt-6 divide-y divide-slate-300 border-y border-slate-300">
          {questions.map(([question, answer]) => (
            <details key={question} className="py-1">
              <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-[#10263a] focus-visible:outline-2 focus-visible:outline-blue-700">
                {question}
              </summary>
              <p className="pb-4 text-base leading-7 text-slate-600">{answer}</p>
            </details>
          ))}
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
        </div>
        <Button asChild size="lg" className="shrink-0 bg-[#10263a] text-white hover:bg-[#173b59]">
          <Link to="/piloto">
            Solicitar acesso ao piloto <ArrowUpRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

function LandingPage() {
  return (
    <div data-site-publico className="min-h-screen bg-white font-sans text-slate-900">
      <a
        href="#conteudo-principal"
        className="absolute left-4 top-4 z-[60] -translate-y-[200%] rounded-md bg-[#10263a] px-4 py-2 text-sm font-semibold text-white focus:translate-y-0"
      >
        Pular para o conteúdo principal
      </a>
      <Header />
      <main id="conteudo-principal" tabIndex={-1} className="outline-none">
        <Hero />
        <ProblemSection />
        <WorkFlowSection />
        <PlatformSection />
        <DebateSection />
        <GovernanceSection />
        <LegalAreasSection />
        <StatusSection />
        <QuestionsSection />
        <PilotSection />
      </main>
      <PublicFooter />
      <nav
        aria-label="Acesso ao piloto no celular"
        className="public-mobile-cta fixed inset-x-0 bottom-0 z-30 bg-[#10263a] px-4 py-4 text-center lg:hidden"
      >
        <Link
          to="/piloto"
          className="font-semibold text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          Solicitar acesso ao piloto
        </Link>
      </nav>
    </div>
  );
}
