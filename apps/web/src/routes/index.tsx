import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bot,
  Check,
  ChevronRight,
  ChevronLeft,
  ClipboardCheck,
  FileCheck2,
  FileText,
  FolderKanban,
  History,
  LockKeyhole,
  Menu,
  MessagesSquare,
  Network,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PublicFooter } from "@/components/public/PublicPageShell";
import { MobileAccessSection } from "@/components/public/MobileAccessSection";
import { LegalAreaCatalog } from "@/modules/legal-areas/components/LegalAreaCatalog";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DZ23 Jurídico.IA — Várias IAs argumentam. O advogado decide." },
      {
        name: "description",
        content:
          "Uma plataforma multiespecialidade para organizar processos, analisar evidências e comparar estratégias jurídicas com inteligência multi-IA e revisão humana.",
      },
      { name: "robots", content: "index, follow" },
      {
        property: "og:title",
        content: "DZ23 Jurídico.IA — Várias IAs argumentam. O advogado decide.",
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
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const keyboardOpenedMenuRef = useRef(false);
  useEffect(() => {
    if (!open) return;

    if (keyboardOpenedMenuRef.current) {
      mobileMenuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
      keyboardOpenedMenuRef.current = false;
    }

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
    ["Como funciona", "#como-funciona"],
    ["Debate", "#debate"],
    ["Sofia IA", "#sofia"],
    ["Governança", "#governanca"],
    ["Áreas jurídicas", "#areas-juridicas"],
    ["Perguntas", "#perguntas"],
    ["Piloto", "#piloto"],
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-[#d9dee5] bg-[#f7f5f1]">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="#conteudo-principal" className="flex items-center gap-3 text-[#10263a]">
          <img
            src="/dz23-juridico-logo.webp"
            srcSet="/dz23-juridico-logo-160.webp 160w, /dz23-juridico-logo-320.webp 320w, /dz23-juridico-logo-480.webp 480w, /dz23-juridico-logo.webp 800w"
            sizes="160px"
            width={800}
            height={253}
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
            <Link to="/piloto">
              Solicitar acesso ao piloto <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          className="rounded-md p-2 text-[#10263a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f7f5f1] lg:hidden"
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              keyboardOpenedMenuRef.current = true;
            }
          }}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="menu-mobile"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          ref={mobileMenuRef}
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
            to="/piloto"
            className="mt-2 block rounded-md bg-[#10263a] px-4 py-3 text-center text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f5f1]"
          >
            Solicitar acesso ao piloto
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
              <p className="text-xs text-slate-400">Inventário de autos e estratégia</p>
            </div>
          </div>
          <span className="border border-amber-300/40 px-2 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
            Sintético
          </span>
        </div>
        <div className="grid grid-cols-1 gap-0 sm:grid-cols-[128px_1fr] lg:grid-cols-[150px_1fr]">
          <aside className="bg-[#091b2b] p-4 sm:border-r sm:border-white/10">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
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
                className={`mb-2 flex items-center gap-2 px-2 py-2 text-xs ${label === "Evidências" ? "bg-violet-500/15 font-semibold text-violet-200" : "text-slate-400"}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                <span className="ml-auto text-xs text-slate-400">{count}</span>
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
              <span className="text-xs text-violet-300">62% inventariado</span>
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
                  <span className="flex items-center gap-2 text-xs text-slate-200">
                    <FileCheck2 className="h-3.5 w-3.5 text-slate-400" />
                    {name}
                  </span>
                  <span className={`text-xs ${color}`}>{status}</span>
                </div>
              ))}
            </div>
            <div className="border border-violet-300/40 bg-violet-400/10 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-200">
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
      <p className="mt-3 text-right text-xs text-slate-300">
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
          <h1 className="dz-display-title max-w-xl font-semibold">
            Várias <span className="text-[#4b28f0]">IAs</span> argumentam.{" "}
            <span className="text-[#10263a]">O advogado decide.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#415166] sm:text-lg">
            Organize autos, compare evidências e teses em um debate multi-IA auditável, com revisão
            humana em cada decisão.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="bg-[#10263a] text-white hover:bg-[#173b59]">
              <Link to="/piloto">
                Solicitar acesso ao piloto <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Link
              to="/demo"
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#9aa6b4] px-5 text-sm font-medium text-[#10263a] transition hover:bg-[#e9edf0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
            >
              Ver a demonstração <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <p className="mt-6 max-w-md text-xs leading-5 text-[#526174]">
            Explore as telas e os fluxos do produto. Operações com casos reais serão ativadas após a
            conexão e homologação do backend.
          </p>
        </div>
        <div className="overflow-hidden border border-[#d9dee5] bg-[#0c2236]">
          <div className="relative h-36 overflow-hidden sm:h-44 lg:h-52">
            <picture>
              <source
                type="image/avif"
                srcSet="/dz23-juridico-hero-office-768.avif 768w, /dz23-juridico-hero-office-1280.avif 1280w, /dz23-juridico-hero-office-1920.avif 1920w"
                sizes="(max-width: 767px) 100vw, 50vw"
              />
              <img
                src="/dz23-juridico-hero-office.webp"
                srcSet="/dz23-juridico-hero-office-768.webp 768w, /dz23-juridico-hero-office.webp 1536w"
                sizes="(max-width: 767px) 100vw, 50vw"
                alt="Mesa de trabalho jurídico com autos, pasta e computador em um escritório contemporâneo"
                width="1536"
                height="1024"
                fetchPriority="low"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0c2236]/75 via-[#0c2236]/10 to-transparent"
              />
            </picture>
            <p className="absolute left-4 top-3 bg-[#0c2236]/75 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/90 sm:left-6">
              Ambiente de trabalho · imagem ilustrativa
            </p>
          </div>
          <div className="relative -mt-4 px-3 pb-3 sm:-mt-6 sm:px-5 sm:pb-5 lg:px-6 lg:pb-6">
            <CasePreview />
          </div>
        </div>
      </div>
      <div className="border-t border-[#d9dee5]">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-10 gap-y-3 px-5 py-5 text-xs text-[#526174] lg:px-8">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#5a43bd]" />
            Revisão humana
          </span>
          <span className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[#5a43bd]" />
            Acesso por escritório
          </span>
          <span className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#5a43bd]" />
            Rastreabilidade
          </span>
        </div>
      </div>
    </section>
  );
}

function PlatformSection() {
  const slides = [
    {
      id: "autos",
      label: "Autos e documentos",
      icon: FolderKanban,
      title: "O caso começa com os autos organizados.",
      left: [
        ["Documentos", "Peças, anexos e versões reunidos no contexto do caso."],
        ["Inventário", "Arquivos e páginas com estado de processamento visível."],
      ],
      right: [
        ["Pendências", "Falhas e itens que pedem conferência aparecem no fluxo."],
        ["Histórico", "Ações e alterações ficam associadas ao caso."],
      ],
      panelTitle: "Inventário do caso",
      rows: [
        "Petição inicial · conferida",
        "Contrato · revisão pendente",
        "Anexo 03 · aguardando leitura",
      ],
      panelNote: "Ações com autos reais aguardam conexão ao backend.",
    },
    {
      id: "evidencias",
      label: "Evidências",
      icon: Search,
      title: "Cada evidência mantém origem e contexto.",
      left: [
        ["Trecho de origem", "Referência ao documento e à página para conferência."],
        ["Classificação", "Fato documentado, alegado, inferido ou contraditório."],
      ],
      right: [
        ["Lacunas", "Pontos sem suporte permanecem identificados como pendentes."],
        ["Revisão humana", "A equipe confirma a leitura antes de usar uma evidência."],
      ],
      panelTitle: "Matriz de evidências",
      rows: [
        "Entrega prevista · documento p. 08",
        "Comprovante · origem a conferir",
        "Dano alegado · sem suporte anexado",
      ],
      panelNote: "Exemplo visual com referências fictícias.",
    },
    {
      id: "debate",
      label: "Debate multi-IA",
      icon: MessagesSquare,
      title: "Estratégias examinadas por perspectivas distintas.",
      left: [
        ["Defesa", "Estrutura argumentos favoráveis com base no material disponível."],
        ["Crítico", "Procura lacunas, contradições e premissas frágeis."],
      ],
      right: [
        ["Avaliador", "Compara suporte e questões ainda em aberto."],
        ["Auditor", "Registra fontes, limites e pontos que exigem validação."],
      ],
      panelTitle: "Sala de debate",
      rows: [
        "Defesa · hipótese fundamentada",
        "Crítico · comprovante não localizado",
        "Advogado · revisão necessária",
      ],
      panelNote: "O painel é ilustrativo; não há consulta real a modelos.",
    },
    {
      id: "minutas",
      label: "Minutas e aprovação",
      icon: FileCheck2,
      title: "A revisão profissional conduz cada entrega.",
      left: [
        ["Rascunho", "Texto estruturado para edição e conferência."],
        ["Fontes", "Referências ligadas ao trecho que precisa de validação."],
      ],
      right: [
        ["Aprovação", "Pendências e autoria ficam claras antes de concluir."],
        ["Exportação", "A saída é preparada conforme o fluxo e as permissões."],
      ],
      panelTitle: "Revisão da minuta",
      rows: [
        "Qualificação · conferir dados",
        "Fundamentação · validar fontes",
        "Pedidos · aguardando aprovação",
      ],
      panelNote: "Geração, aprovação e exportação dependem da API.",
    },
    {
      id: "governanca",
      label: "Governança",
      icon: ShieldCheck,
      title: "Acesso e decisões seguem controles explícitos.",
      left: [
        ["Identidade", "O contexto da empresa vem da sessão autenticada."],
        ["Permissões", "A interface respeita papel e escopo recebidos da API."],
      ],
      right: [
        ["Auditoria", "Eventos relevantes preservam autoria e contexto."],
        ["MCP Universal", "Conectores externos aguardam backend e homologação."],
      ],
      panelTitle: "Controles do espaço",
      rows: [
        "Empresa · contexto da sessão",
        "Conector MCP · indisponível",
        "Ação sensível · aprovação necessária",
      ],
      panelNote: "Estados operacionais serão confirmados pelo backend.",
    },
  ] as const;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [resumeByControl, setResumeByControl] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [isInView, setIsInView] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabListRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const showcaseGridRef = useRef<HTMLDivElement>(null);
  const showcaseStageRef = useRef<HTMLDivElement>(null);
  const leftFeatureRefs = useRef<Array<HTMLElement | null>>([]);
  const rightFeatureRefs = useRef<Array<HTMLElement | null>>([]);
  const [connectors, setConnectors] = useState<Array<{ id: string; d: string }>>([]);
  const [connectorsSize, setConnectorsSize] = useState({ width: 0, height: 0 });
  const [activePill, setActivePill] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const activeSlide = slides[activeIndex] ?? slides[0]!;
  const ActiveIcon = activeSlide.icon;
  const autoplayState = isPaused
    ? "paused-by-user"
    : hasFocus && !resumeByControl
      ? "paused-by-interaction"
      : reducedMotion
        ? "reduced-motion"
        : !isInView
          ? "offscreen"
          : !isDocumentVisible
            ? "document-hidden"
            : "running";

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(media.matches);
    updateMotionPreference();
    media.addEventListener("change", updateMotionPreference);
    return () => media.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const updateVisibility = () => setIsDocumentVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.1 },
    );
    observer.observe(section);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (
      isPaused ||
      (hasFocus && !resumeByControl) ||
      reducedMotion ||
      !isInView ||
      !isDocumentVisible
    )
      return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [
    hasFocus,
    isDocumentVisible,
    isInView,
    isPaused,
    reducedMotion,
    resumeByControl,
    slides.length,
  ]);

  useLayoutEffect(() => {
    const list = tabListRef.current;
    const tab = tabRefs.current[activeIndex];
    if (!list || !tab) return;
    const updatePill = () => {
      const listRect = list.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const next = {
        left: tabRect.left - listRect.left,
        top: tabRect.top - listRect.top,
        width: tabRect.width,
        height: tabRect.height,
      };
      setActivePill((current) =>
        Math.abs(current.left - next.left) < 0.5 &&
        Math.abs(current.top - next.top) < 0.5 &&
        Math.abs(current.width - next.width) < 0.5 &&
        Math.abs(current.height - next.height) < 0.5
          ? current
          : next,
      );
    };
    updatePill();
    const observer = new ResizeObserver(updatePill);
    observer.observe(list);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [activeIndex, slides.length]);

  useLayoutEffect(() => {
    const root = showcaseGridRef.current;
    const stage = showcaseStageRef.current;
    if (!root || !stage || !window.matchMedia("(min-width: 1024px)").matches) {
      setConnectors([]);
      return;
    }

    const measure = () => {
      const rootRect = root.getBoundingClientRect();
      const local = (element: HTMLElement) => {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left - rootRect.left,
          right: rect.right - rootRect.left,
          top: rect.top - rootRect.top,
          height: rect.height,
        };
      };
      const center = local(stage);
      const next: Array<{ id: string; d: string }> = [];

      for (const side of ["left", "right"] as const) {
        const cards = side === "left" ? leftFeatureRefs.current : rightFeatureRefs.current;
        const validCards = cards.filter((card): card is HTMLElement => card !== null);
        validCards.forEach((card, index) => {
          const box = local(card);
          const x1 = side === "left" ? box.right : box.left;
          const y1 = box.top + box.height / 2;
          const x2 = side === "left" ? center.left : center.right;
          const y2 = center.top + (center.height * (index + 1)) / (validCards.length + 1);
          const middle = (x1 + x2) / 2;
          next.push({
            id: `${side}-${index}`,
            d: `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`,
          });
        });
      }

      setConnectorsSize({ width: rootRect.width, height: rootRect.height });
      setConnectors(next);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(stage);
    for (const card of [...leftFeatureRefs.current, ...rightFeatureRefs.current]) {
      if (card) observer.observe(card);
    }
    let mounted = true;
    void document.fonts?.ready.then(() => {
      if (mounted) measure();
    });
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [activeIndex]);

  const selectSlide = (index: number, focusTab = false) => {
    const next = (index + slides.length) % slides.length;
    setActiveIndex(next);
    if (focusTab) tabRefs.current[next]?.focus();
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectSlide(activeIndex + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectSlide(activeIndex - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectSlide(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectSlide(slides.length - 1, true);
    }
  };

  return (
    <section
      id="como-funciona"
      ref={sectionRef}
      data-autoplay-state={autoplayState}
      aria-labelledby="showcase-title"
      onMouseEnter={() => {
        setResumeByControl(false);
        setHasFocus(true);
      }}
      onMouseLeave={() => {
        setResumeByControl(false);
        setHasFocus(false);
      }}
      onFocusCapture={() => {
        setResumeByControl(false);
        setHasFocus(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setResumeByControl(false);
          setHasFocus(false);
        }
      }}
      className="bg-[#f5f7fb] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-700">
            Conheça o espaço de trabalho
          </p>
          <h2 id="showcase-title" className="dz-section-title mt-3 font-semibold text-[#10263a]">
            Do processo à decisão, cada etapa no seu lugar.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            Explore como o DZ23 organiza documentos, evidências, debate e revisão. Os painéis usam
            dados sintéticos; operações com casos reais aguardam a conexão homologada ao backend.
          </p>
        </div>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row">
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Partes do espaço de trabalho"
            className="relative flex max-w-full flex-wrap justify-center gap-1.5 rounded-xl border border-slate-300 bg-white/80 p-1.5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute z-0 rounded-lg bg-[#10263a] transition-[left,top,width,height] duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
              style={activePill}
            />
            {slides.map((slide, index) => {
              const Icon = slide.icon;
              const selected = activeIndex === index;
              return (
                <button
                  key={slide.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${slide.id}`}
                  aria-selected={selected}
                  aria-controls="showcase-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectSlide(index)}
                  onKeyDown={handleTabKeyDown}
                  className={`relative z-10 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 sm:min-h-11 sm:px-4 sm:text-sm ${selected ? "bg-[#10263a] text-white" : "text-[#415166] hover:text-[#10263a]"}`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {slide.label}
                </button>
              );
            })}
          </div>
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => {
                if (isPaused) {
                  setResumeByControl(true);
                  setHasFocus(false);
                } else {
                  setResumeByControl(false);
                }
                setIsPaused((paused) => !paused);
              }}
              aria-label={
                isPaused ? "Retomar apresentação automática" : "Pausar apresentação automática"
              }
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-[#10263a] transition hover:border-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 sm:h-11 sm:w-11"
            >
              {isPaused ? (
                <Play aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Pause aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {!reducedMotion && (
          <div
            className="mx-auto mt-3 h-1 max-w-3xl overflow-hidden bg-slate-200"
            aria-hidden="true"
          >
            <span
              key={`${activeSlide.id}-${isPaused}-${hasFocus}`}
              className="dz-carousel-progress block h-full origin-left bg-violet-600"
              data-paused={isPaused || hasFocus}
            />
          </div>
        )}

        <div
          id="showcase-panel"
          role="tabpanel"
          aria-labelledby={`showcase-tab-${activeSlide.id}`}
          aria-roledescription="slide"
          tabIndex={0}
          onPointerDown={(event) => {
            touchStartX.current = event.pointerType === "touch" ? event.clientX : null;
          }}
          onPointerUp={(event) => {
            if (touchStartX.current === null) return;
            const delta = event.clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 48) selectSlide(activeIndex + (delta < 0 ? 1 : -1));
          }}
          onPointerCancel={() => {
            touchStartX.current = null;
          }}
          className="mt-7 rounded-2xl border border-slate-300 bg-[#f7f5f1] p-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-4 sm:mt-8 sm:p-5 lg:p-8"
          style={{ touchAction: "pan-y" }}
        >
          <div
            ref={showcaseGridRef}
            key={activeSlide.id}
            className="dz-carousel-enter relative grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,27rem)_minmax(0,1fr)] lg:gap-5"
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full overflow-visible lg:block"
              viewBox={`0 0 ${connectorsSize.width || 1} ${connectorsSize.height || 1}`}
              preserveAspectRatio="none"
            >
              {connectors.map(({ id, d }, index) => (
                <path
                  key={`${activeSlide.id}-${id}`}
                  d={d}
                  pathLength="1"
                  fill="none"
                  stroke="#7160cf"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="dz-carousel-connector"
                  style={{ animationDelay: `${(index % 2) * 80}ms` }}
                />
              ))}
            </svg>

            <div className="relative z-10 order-2 grid gap-3 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
              {activeSlide.left.map(([title, description], index) => (
                <article
                  key={title}
                  ref={(element) => {
                    leftFeatureRefs.current[index] = element;
                  }}
                  className="dz-carousel-card-left border border-slate-200 bg-white p-4 sm:p-5"
                  style={{ animationDelay: `${(index + 1) * 70}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center bg-violet-50 text-violet-700">
                      <Check aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#10263a]">{title}</h3>
                      <p className="mt-1.5 text-xs leading-5 text-slate-600">{description}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div
              ref={showcaseStageRef}
              className="dz-carousel-stage relative z-10 order-1 border border-[#263f54] bg-[#0c2236] text-white shadow-xl sm:p-1 lg:order-2"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center bg-violet-500/15 text-violet-200">
                    <ActiveIcon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">DZ23 Jurídico.IA</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      Espaço de trabalho · caso 0000-00
                    </p>
                  </div>
                </div>
                <span className="shrink-0 border border-amber-300/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                  Sintético
                </span>
              </div>
              <div className="space-y-4 p-4 sm:p-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-200">
                    {activeSlide.label}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug sm:text-xl">
                    {activeSlide.title}
                  </h3>
                </div>
                <div className="space-y-2">
                  {activeSlide.rows.map((row, index) => (
                    <div
                      key={row}
                      className="flex items-center gap-3 border border-white/10 bg-white/[.035] px-3 py-3"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center bg-white/5 text-[10px] font-semibold tabular-nums text-slate-400">
                        0{index + 1}
                      </span>
                      <span className="min-w-0 text-xs leading-5 text-slate-200">{row}</span>
                    </div>
                  ))}
                </div>
                <p className="border-l-2 border-violet-400 pl-3 text-[11px] leading-5 text-slate-300">
                  {activeSlide.panelNote}
                </p>
              </div>
            </div>

            <div className="relative z-10 order-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {activeSlide.right.map(([title, description], index) => (
                <article
                  key={title}
                  ref={(element) => {
                    rightFeatureRefs.current[index] = element;
                  }}
                  className="dz-carousel-card-right border border-slate-200 bg-white p-4 sm:p-5"
                  style={{ animationDelay: `${(index + 1) * 70}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center bg-[#eaf1f6] text-[#173b59]">
                      <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#10263a]">{title}</h3>
                      <p className="mt-1.5 text-xs leading-5 text-slate-600">{description}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-300 pt-3">
            <button
              type="button"
              aria-label="Ver etapa anterior"
              onClick={() => selectSlide(activeIndex - 1)}
              className="inline-flex min-h-10 items-center gap-2 px-2 text-xs font-semibold text-[#173b59] hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Anterior
            </button>
            <p
              className="text-xs tabular-nums text-slate-600"
              aria-label={`Etapa ${activeIndex + 1} de ${slides.length}`}
            >
              {String(activeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              aria-label="Ver próxima etapa"
              onClick={() => selectSlide(activeIndex + 1)}
              className="inline-flex min-h-10 items-center gap-2 px-2 text-xs font-semibold text-[#173b59] hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            >
              Próxima <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function DebateSection() {
  const roles = [
    {
      id: "defesa",
      label: "Defesa",
      argument:
        "Organiza uma hipótese favorável somente a partir dos trechos disponíveis no caso demonstrativo.",
      reference: "Contrato demonstrativo · página 08 · referência fictícia",
    },
    {
      id: "critico",
      label: "Crítico",
      argument:
        "Aponta uma lacuna entre a cláusula apresentada e o comprovante de entrega que ainda precisa de conferência.",
      reference: "Contrato demonstrativo · página 08 + comprovante fictício",
    },
    {
      id: "avaliador",
      label: "Avaliador",
      argument:
        "Compara suporte, lacunas e perguntas abertas sem transformar a hipótese em conclusão jurídica.",
      reference: "Síntese das referências fictícias · sem fonte externa validada",
    },
    {
      id: "auditor",
      label: "Auditor",
      argument:
        "Registra a origem do material, a integridade do arquivo e o estado de validação antes de qualquer uso.",
      reference: "Origem, hash e validação externa · estados ilustrativos",
    },
  ] as const;
  const [activeRole, setActiveRole] = useState<(typeof roles)[number]["id"]>(roles[0].id);
  const roleTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedRole = roles.find(({ id }) => id === activeRole) ?? roles[0];

  const moveRoleFocus = (index: number) => {
    const nextIndex = (index + roles.length) % roles.length;
    const nextRole = roles[nextIndex];
    if (!nextRole) return;
    setActiveRole(nextRole.id);
    roleTabRefs.current[nextIndex]?.focus();
  };

  return (
    <section id="debate" className="bg-[#0c2236] py-24 text-white lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
        <div>
          <h2 className="dz-section-title mt-6 font-semibold">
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
          <p className="mt-6 border-l-2 border-violet-300 pl-4 text-lg font-semibold text-white">
            A IA nunca aprova. Você sim.
          </p>
        </div>
        <div className="border border-white/10 bg-[#071827] p-5 sm:p-7">
          <div
            aria-label="Perspectivas do debate demonstrativo"
            className="flex flex-wrap gap-2 border-b border-white/10 pb-5"
            role="tablist"
          >
            {roles.map(({ id, label }, index) => (
              <button
                key={id}
                ref={(element) => {
                  roleTabRefs.current[index] = element;
                }}
                id={`debate-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={activeRole === id}
                aria-controls="debate-panel"
                tabIndex={activeRole === id ? 0 : -1}
                onClick={() => setActiveRole(id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    moveRoleFocus(index + 1);
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    moveRoleFocus(index - 1);
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    moveRoleFocus(0);
                  } else if (event.key === "End") {
                    event.preventDefault();
                    moveRoleFocus(roles.length - 1);
                  }
                }}
                className={`border px-3 py-2 text-xs transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071827] ${activeRole === id ? "border-violet-300 bg-violet-300/15 text-white" : "border-white/10 text-slate-300 hover:border-white/30 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-400">
            Exemplo fictício. Nenhuma citação jurídica externa foi consultada ou validada.
          </p>
          <div
            id="debate-panel"
            role="tabpanel"
            aria-labelledby={`debate-tab-${selectedRole.id}`}
            tabIndex={0}
            className="mt-5 min-h-48 border border-white/10 bg-white/[0.025] p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-lg font-semibold text-white">{selectedRole.label}</h3>
              <span className="border border-amber-200/30 bg-amber-200/10 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-amber-100">
                dado sintético
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">{selectedRole.argument}</p>
            <div className="mt-5 border-l-2 border-violet-300/70 pl-3">
              <p className="text-xs font-bold uppercase tracking-widest text-violet-200">
                Referência do exemplo
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">{selectedRole.reference}</p>
            </div>
            <div className="mt-5 border border-violet-300/40 bg-violet-400/10 p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-violet-200">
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

function SofiaSection() {
  return (
    <section id="sofia" className="bg-[#f7f5f1] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-20 lg:px-8">
        <div className="max-w-xl">
          <h2 className="dz-section-title font-semibold text-[#10263a]">
            Sofia IA, com revisão humana.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            A assistente foi pensada para organizar perguntas, destacar lacunas e deixar visível o
            que precisa de conferência. A prévia abaixo usa apenas conteúdo sintético; não consulta
            processos nem serviços externos.
          </p>
        </div>
        <div className="border border-[#d9dee5] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center bg-[#10263a] text-violet-200">
                <Sparkles aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-semibold text-[#10263a]">Sofia IA</h3>
                <p className="text-xs text-slate-600">Exemplo de apoio à revisão</p>
              </div>
            </div>
            <span className="border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Sintético
            </span>
          </div>
          <p className="mt-6 text-sm leading-6 text-[#25384d]">
            “Os dois documentos demonstrativos registram datas diferentes. Confira os originais
            antes de considerar esse ponto.”
          </p>
          <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2">
            <p>
              <span className="font-semibold text-[#10263a]">Origem:</span> documentos fictícios
            </p>
            <p>
              <span className="font-semibold text-[#10263a]">Revisão:</span> advogado decide
            </p>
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
            <h2 className="dz-section-title font-semibold text-[#10263a]">
              Inteligência com limites claros.
            </h2>
            <p className="mt-5 max-w-lg leading-7 text-slate-600">
              A arquitetura prevê identidade autenticada, permissões por escritório e revisão antes
              de ações sensíveis. Os controles e serviços continuam em homologação.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {(
                [
                  [LockKeyhole, "Acesso controlado", "Permissões por papel e escritório."],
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
              <h3 className="text-xl font-semibold text-[#10263a]">
                Conexão com assistentes de IA
              </h3>
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-600">
              A área de conexões reúne Claude e Codex no fluxo da empresa autenticada. As conexões
              permanecem desativadas até o backend e as aprovações por ação estarem homologados.
            </p>
            <div className="mt-7 space-y-3">
              {["Claude", "Codex"].map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-between border-b border-slate-200 py-3 text-sm"
                >
                  <span className="font-medium text-[#10263a]">{name}</span>
                  <span className="border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-700">
                    Não conectado
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs leading-5 text-slate-600">
              Não declaramos conexão operacional enquanto o backend e os controles correspondentes
              não estiverem validados.
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Esta prévia contém telas e dados sintéticos. O processamento de autos reais, a
              pesquisa de fontes externas e as conexões com assistentes ainda dependem de
              homologação.
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Padrão de integração: MCP Universal · aguardando conexão ao backend.
            </p>
            <div className="mt-5 flex flex-wrap gap-5 border-t border-slate-200 pt-4 text-sm">
              <Link
                to="/privacidade"
                className="font-semibold text-[#173b59] underline underline-offset-4"
              >
                Política de privacidade
              </Link>
              <Link
                to="/termos"
                className="font-semibold text-[#173b59] underline underline-offset-4"
              >
                Termos de uso
              </Link>
            </div>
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

function FaqSection() {
  const [interactiveReady, setInteractiveReady] = useState(false);
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);

  useEffect(() => {
    setInteractiveReady(true);
  }, []);

  const questions = [
    {
      question: "O DZ23 já está disponível para uso?",
      answer:
        "O projeto está em implantação. O escopo do piloto, os serviços e a disponibilidade são confirmados antes de qualquer ativação.",
    },
    {
      question: "Como funciona o produto enquanto o backend é conectado?",
      answer:
        "Estamos construindo as telas e jornadas do DZ23 como produto final. Operações que dependem de API — como processar autos reais, pesquisar fontes jurídicas validadas e conectar serviços externos — só serão ativadas quando o backend estiver conectado e homologado. A demonstração do painel usa dados fictícios identificados como sintéticos.",
    },
    {
      question: "A Sofia IA substitui a revisão do advogado?",
      answer:
        "Não. A proposta mantém a revisão e a decisão profissional. A demonstração desta página é ilustrativa e usa dados sintéticos.",
    },
    {
      question: "Quais áreas jurídicas estão contempladas?",
      answer:
        "Cível, consumo e JEC estão identificadas como área do piloto. As demais especialidades aparecem como planejadas, sem promessa de disponibilidade.",
    },
    {
      question: "Claude e Codex já estão conectados?",
      answer: "Não. As conexões estão planejadas e dependem de backend e controles homologados.",
    },
    {
      question: "Como os dados do escritório serão protegidos?",
      answer:
        "A arquitetura prevê acesso ligado à identidade autenticada e permissões por escritório. O processamento de casos reais só poderá ser habilitado após homologar os controles e serviços correspondentes.",
    },
    {
      question: "Onde os dados serão armazenados?",
      answer:
        "A localização e os fornecedores de cada ambiente devem ser confirmados antes da ativação. A política de privacidade será atualizada com essa informação homologada.",
    },
    {
      question: "Quanto custa?",
      answer:
        "Preços e condições comerciais ainda não foram publicados. A definição ocorre antes da ativação do piloto.",
    },
  ];

  return (
    <section id="perguntas" className="bg-white py-20 lg:py-28" aria-busy={!interactiveReady}>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.7fr_1.3fr] lg:gap-20 lg:px-8">
        <div>
          <h2 className="dz-section-title font-semibold text-[#10263a]">Perguntas frequentes</h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
            O que você pode explorar na interface e o que aguarda conexão com o backend.
          </p>
        </div>
        <div className="border-t border-slate-300" inert={!interactiveReady}>
          {questions.map(({ question, answer }, index) => {
            const isOpen = openQuestion === index;
            const answerId = `pergunta-resposta-${index + 1}`;

            return (
              <div key={question} className="border-b border-slate-300 py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => setOpenQuestion(isOpen ? null : index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-5 text-left text-base font-semibold text-[#10263a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 sm:text-lg"
                >
                  <span>{question}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-90" : ""}`}
                  />
                </button>
                <div id={answerId} hidden={!isOpen}>
                  <p className="mt-3 max-w-2xl pr-8 text-sm leading-6 text-slate-600">{answer}</p>
                </div>
              </div>
            );
          })}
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
          <h2 className="dz-section-title font-semibold">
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
        <SofiaSection />
        <GovernanceSection />
        <LegalAreasSection />
        <FaqSection />
        <MobileAccessSection />
        <PilotSection />
      </main>
      <PublicFooter />
    </div>
  );
}
