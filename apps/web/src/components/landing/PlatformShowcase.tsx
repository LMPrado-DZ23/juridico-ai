import { useEffect, useId, useRef, useState } from "react";
import { Link2 } from "lucide-react";

const descriptions: Record<string, string> = {
  "Documentos reunidos": "Peças e anexos organizados por processo.",
  "Versões identificadas": "Cada atualização mantém sua versão visível.",
  "Referências rastreáveis": "A origem acompanha o trecho consultado.",
  "Revisão humana": "O advogado confere os elementos relevantes.",
  "Fontes vinculadas": "O trecho aponta para o documento de origem.",
  "Trechos organizados": "Evidências reunidas para comparação.",
  "Validação registrada": "O estado da fonte fica disponível para revisão.",
  "Divergências visíveis": "Inconsistências aparecem no contexto.",
  "Papéis definidos": "Cada perspectiva tem uma função identificada.",
  "Argumentos organizados": "As teses ficam agrupadas por papel.",
  "Objeções disponíveis": "O crítico aponta lacunas e contradições.",
  "Decisão humana": "O advogado pode intervir na análise.",
  "Versões preservadas": "Alterações mantêm histórico de versões.",
  "Estrutura organizada": "A minuta separa as partes da peça.",
  "Fontes conferidas": "As referências ficam disponíveis para revisão.",
  "Aprovação humana": "A liberação depende de decisão autorizada.",
  "Acessos controlados": "O acesso respeita o papel autorizado.",
  "Eventos organizados": "Os eventos mantêm seu contexto.",
  "Trilha de auditoria": "Ações relevantes têm registro rastreável.",
  "Responsáveis visíveis": "A autoria da revisão pode ser consultada.",
};

function ShowcaseNote({ note, side }: { note: string; side: "left" | "right" }) {
  const label = note.trim();
  return (
    <div
      data-showcase-note={side}
      className="flex gap-3 rounded-lg border border-border bg-card p-3 shadow-sm"
    >
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
        <Link2 className="h-4 w-4" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{descriptions[label]}</p>
      </div>
    </div>
  );
}

const features = [
  {
    name: "Autos",
    heading: "Autos organizados",
    subtitle: "Processo ilustrativo · 024",
    rows: [
      ["Petição inicial", "Documento recebido"],
      ["Contestação", "Versão 2"],
      ["Despacho", "Referência registrada"],
    ],
    left: ["Documentos reunidos", "Versões identificadas"],
    right: ["Referências rastreáveis", "Revisão humana"],
  },
  {
    name: "Evidências",
    heading: "Matriz de evidências",
    subtitle: "Análise ilustrativa · 018",
    rows: [
      ["Documento A", "Fonte vinculada"],
      ["Documento B", "Em revisão"],
      ["Trecho C", "Página identificada"],
    ],
    left: ["Fontes vinculadas", "Trechos organizados"],
    right: ["Validação registrada", "Divergências visíveis"],
  },
  {
    name: "Debate",
    heading: "Sala de debate",
    subtitle: "Sessão ilustrativa · 003",
    rows: [
      ["Defesa", "Argumento registrado"],
      ["Crítico", "Objeção registrada"],
      ["Avaliador", "Análise pendente"],
    ],
    left: ["Papéis definidos", "Argumentos organizados"],
    right: ["Objeções disponíveis", " Decisão humana"],
  },
  {
    name: "Minutas",
    heading: "Revisão de minutas",
    subtitle: "Minuta ilustrativa · 012",
    rows: [
      ["Estrutura", "Versão 1"],
      ["Fundamentação", "Em revisão"],
      ["Aprovação", "Pendente"],
    ],
    left: ["Versões preservadas", "Estrutura organizada"],
    right: ["Fontes conferidas", "Aprovação humana"],
  },
  {
    name: "Governança",
    heading: "Registro de governança",
    subtitle: "Ambiente ilustrativo",
    rows: [
      ["Acesso", "Permissão registrada"],
      ["Auditoria", "Evento registrado"],
      ["Revisão", "Responsável definido"],
    ],
    left: ["Acessos controlados", "Eventos organizados"],
    right: ["Trilha de auditoria", "Responsáveis visíveis"],
  },
];

const featureAnchors = ["autos", "evidencias", "debate", "minutas", "governanca"] as const;

export function PlatformGrid() {
  return (
    <div className="space-y-5">
      <h3 id="plataforma-funcionalidades" className="text-xl font-semibold text-[#10263a]">
        Funcionalidades da plataforma
      </h3>
      <nav aria-label="Atalhos das funcionalidades" className="flex flex-wrap gap-2">
        {features.map((feature, index) => (
          <a
            key={feature.name}
            href={`#plataforma-${featureAnchors[index]}`}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#10263a] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {feature.name}
          </a>
        ))}
      </nav>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <article
            key={feature.name}
            id={`plataforma-${featureAnchors[index]}`}
            tabIndex={-1}
            className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 text-[#10263a] focus-visible:outline focus-visible:outline-2"
          >
            <h4 className="text-lg font-semibold">{feature.name}</h4>
            <p className="mt-1 text-sm text-slate-600">{feature.heading}</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {[...feature.left, ...feature.right].map((note) => (
                <li key={note}>
                  <strong className="text-[#10263a]">{note.trim()}</strong> ·{" "}
                  {descriptions[note.trim()]}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PlatformShowcase() {
  const id = useId();
  const [active, setActive] = useState(0);
  const [announcement, setAnnouncement] = useState({ text: "", sequence: 0 });
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const pointerPlaying = useRef<boolean | null>(null);
  const [touching, setTouching] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [reduced, setReduced] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const canvas = useRef<HTMLDivElement>(null);
  const [connections, setConnections] = useState<{
    width: number;
    height: number;
    paths: string[];
  }>({ width: 0, height: 0, paths: [] });
  useEffect(() => {
    const area = canvas.current;
    if (!area) return;
    const measure = () => {
      const center = area.querySelector<HTMLElement>("[data-showcase-center]");
      if (!center || !area.clientWidth) return;
      const bounds = area.getBoundingClientRect();
      const panel = center.getBoundingClientRect();
      const paths: string[] = [];
      for (const side of ["left", "right"] as const) {
        const notes = Array.from(
          area.querySelectorAll<HTMLElement>(`[data-showcase-note="${side}"]`),
        );
        notes.forEach((note, index) => {
          const box = note.getBoundingClientRect();
          const noteY = box.top + box.height / 2 - bounds.top;
          const panelY = panel.top + (panel.height * (index + 1)) / (notes.length + 1) - bounds.top;
          const x1 = (side === "left" ? box.right : panel.right) - bounds.left;
          const x2 = (side === "left" ? panel.left : box.left) - bounds.left;
          const y1 = side === "left" ? noteY : panelY;
          const y2 = side === "left" ? panelY : noteY;
          const mid = (x1 + x2) / 2;
          paths.push(`M ${x1} ${y1} C ${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`);
        });
      }
      setConnections({ width: bounds.width, height: bounds.height, paths });
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(area);
    const center = area.querySelector<HTMLElement>("[data-showcase-center]");
    if (center) observer?.observe(center);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [active]);
  useEffect(() => {
    setHydrated(true);
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const rotating = playing && !reduced && !hovered && !touching;
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setActive((n) => (n + 1) % features.length), 6000);
    return () => window.clearInterval(timer);
  }, [rotating, active]);
  const feature = features[active]!;
  function move(step: number) {
    const next = (active + step + features.length) % features.length;
    setActive(next);
    setAnnouncement((previous) => ({
      text: `${features[next]!.heading}, ${next + 1} de ${features.length}`,
      sequence: previous.sequence + 1,
    }));
  }
  return (
    <section
      aria-label="Funcionalidades da plataforma"
      aria-roledescription="carrossel"
      data-playing={playing}
      data-flow-playing={rotating}
      data-hydrated={hydrated}
      className="space-y-6 rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-8"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => {
        setPlaying(false);
      }}
    >
      <style>{`
        @keyframes showcase-flow { to { stroke-dashoffset: -48; } }
        .showcase-canvas {
          background-image: linear-gradient(to right, hsl(var(--border) / .55) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--border) / .55) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .showcase-flow { stroke-dasharray: 5 11; animation: showcase-flow 1.5s linear infinite; }
        [data-flow-playing="false"] .showcase-flow { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .showcase-flow { animation: none; } }
      `}</style>
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Conheça a plataforma</p>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Da organização à revisão
        </h2>
        <p className="text-sm text-muted-foreground">
          Demonstração com dados exclusivamente ilustrativos.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={reduced}
          onPointerDown={() => {
            pointerPlaying.current = playing;
          }}
          onPointerCancel={() => {
            pointerPlaying.current = null;
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") pointerPlaying.current = null;
          }}
          onClick={(event) => {
            const previous = event.detail > 0 ? pointerPlaying.current : null;
            pointerPlaying.current = null;
            setPlaying(previous === null ? (p) => !p : !previous);
          }}
          className="order-last min-h-11 min-w-11 rounded-md border px-3 py-2 text-sm disabled:opacity-60"
        >
          {playing ? "Pausar" : "Retomar"}
        </button>
        <div role="tablist" aria-label="Funcionalidades" className="flex flex-wrap gap-2">
          {features.map((item, index) => (
            <button
              key={item.name}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-selected={active === index}
              aria-controls={`${id}-panel`}
              tabIndex={active === index ? 0 : -1}
              ref={(el) => {
                tabs.current[index] = el;
              }}
              onClick={() => setActive(index)}
              onKeyDown={(e) => {
                const next =
                  e.key === "ArrowRight"
                    ? (index + 1) % features.length
                    : e.key === "ArrowLeft"
                      ? (index + features.length - 1) % features.length
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? features.length - 1
                          : null;
                if (next !== null) {
                  e.preventDefault();
                  setActive(next);
                  tabs.current[next]?.focus();
                }
              }}
              className={`min-h-11 rounded-md border px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${active === index ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={canvas}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        tabIndex={0}
        className="showcase-canvas touch-pan-y touch-pinch-zoom relative grid items-center gap-4 rounded-xl bg-muted/40 p-4 lg:grid-cols-[1fr_1.65fr_1fr] lg:gap-12 lg:p-6"
        onTouchStart={(event) => {
          const touch = event.touches.length === 1 ? event.touches[0] : null;
          touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
          setTouching(!!touch);
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          const touch = event.changedTouches[0];
          touchStart.current = null;
          setTouching(false);
          if (!start || !touch || event.touches.length > 0) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => {
          touchStart.current = null;
          setTouching(false);
        }}
      >
        <svg
          aria-hidden="true"
          data-showcase-ready={connections.paths.length === 4}
          viewBox={`0 0 ${connections.width || 1} ${connections.height || 1}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full text-primary lg:block"
        >
          {connections.paths.map((d) => (
            <g key={d}>
              <path d={d} fill="none" stroke="currentColor" strokeWidth="2" opacity=".3" />
              <path
                d={d}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="showcase-flow"
              />
            </g>
          ))}
        </svg>
        <div className="relative order-2 space-y-3 lg:order-1">
          {feature.left.map((note) => (
            <ShowcaseNote key={note} note={note} side="left" />
          ))}
        </div>
        <div
          data-showcase-center
          className="relative order-1 space-y-3 rounded-xl border border-border bg-card p-5 shadow-sm lg:order-2"
        >
          <p className="text-xs text-muted-foreground">{feature.subtitle}</p>
          <h3 className="text-xl font-semibold">{feature.heading}</h3>
          <dl className="divide-y divide-border">
            {feature.rows.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <dt className="font-medium">{label}</dt>
                <dd className="text-muted-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative order-3 space-y-3">
          {feature.right.map((note) => (
            <ShowcaseNote key={note} note={note} side="right" />
          ))}
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement.text && <span key={announcement.sequence}>{announcement.text}</span>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => move(-1)}
          className="min-h-11 min-w-11 rounded-md border px-3 py-2 text-sm"
        >
          Anterior
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          className="min-h-11 min-w-11 rounded-md border px-3 py-2 text-sm"
        >
          Próxima
        </button>
        {reduced && <span className="text-xs text-muted-foreground">Movimento reduzido ativo</span>}
        <span className="text-sm text-muted-foreground" aria-live="off">
          {active + 1} de {features.length}
        </span>
      </div>
    </section>
  );
}
