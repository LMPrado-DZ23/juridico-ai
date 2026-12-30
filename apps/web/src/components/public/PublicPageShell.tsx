import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, FileText, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

const mobileLinks = [
  { to: "/precos", label: "Preços" },
  { to: "/planos", label: "Planos" },
  { to: "/ajuda", label: "Ajuda" },
  { to: "/demo", label: "Demonstração" },
  { to: "/piloto", label: "Piloto" },
] as const;

export function PublicPageShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);
  return (
    <div className="min-h-screen bg-[#f7f5f1] font-sans text-[#10263a]">
      <header className="sticky top-0 z-40 border-b border-[#d9dee5] bg-[#f7f5f1]">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-5 lg:px-8">
          <Link to="/" aria-label="DZ23 Jurídico.IA — início" className="shrink-0">
            <img
              src="/dz23-juridico-logo.webp"
              srcSet="/dz23-juridico-logo-160.webp 160w, /dz23-juridico-logo-320.webp 320w, /dz23-juridico-logo-480.webp 480w, /dz23-juridico-logo.webp 800w"
              sizes="160px"
              width={800}
              height={253}
              alt="DZ23 Jurídico.IA"
              className="h-8 w-auto max-w-[132px] object-contain object-left sm:h-10 sm:max-w-[200px]"
            />
          </Link>
          <nav aria-label="Navegação pública" className="hidden items-center gap-6 md:flex">
            <Link
              to="/precos"
              className="inline-flex min-h-11 items-center text-sm hover:underline"
            >
              Preços
            </Link>
            <Link
              to="/planos"
              className="inline-flex min-h-11 items-center text-sm hover:underline"
            >
              Planos
            </Link>
            <Link to="/ajuda" className="inline-flex min-h-11 items-center text-sm hover:underline">
              Ajuda
            </Link>
            <Link to="/demo" className="inline-flex min-h-11 items-center text-sm hover:underline">
              Demonstração
            </Link>
          </nav>
          <div ref={menuRef} className="relative ml-auto md:hidden">
            <details
              open={menuOpen}
              onToggle={(event) => setMenuOpen(event.currentTarget.open)}
            >
              <summary
                ref={triggerRef}
                className="flex min-h-11 cursor-pointer list-none items-center border border-[#b9c7d5] px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 [&::-webkit-details-marker]:hidden"
              >
                Menu
              </summary>
              <nav
                id="public-mobile-navigation"
                aria-label="Navegação pública móvel"
                className="absolute right-0 top-full z-50 mt-2 min-w-44 border border-[#d9dee5] bg-white p-2 shadow-md"
              >
                {mobileLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-11 items-center px-3 text-sm hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </details>
          </div>
          <Link
            to="/piloto"
            className="inline-flex min-h-11 items-center gap-2 bg-[#10263a] px-3 text-xs font-semibold text-white hover:bg-[#173b59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
          >
            Piloto <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </header>
      {children}
      <PublicFooter />
    </div>
  );
}

const footerColumns = [
  {
    title: "Produto",
    links: [
      { label: "Como funciona", href: "/#como-funciona" },
      { label: "Debate multi-IA", href: "/#debate" },
      { label: "Sofia IA", href: "/#sofia" },
      { label: "Áreas jurídicas", href: "/areas-juridicas" },
      { label: "Demonstração", href: "/demo" },
    ],
  },
  {
    title: "Suporte",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Perguntas frequentes", href: "/#perguntas" },
      { label: "Solicitar acesso ao piloto", href: "/piloto" },
    ],
  },
  {
    title: "Empresa e legal",
    links: [
      { label: "Política de Privacidade", href: "/privacidade" },
      { label: "Termos de Uso", href: "/termos" },
      { label: "Contato de privacidade", href: "mailto:dpo@dz23juridico.com.br" },
    ],
  },
  {
    title: "Projeto",
    links: [
      {
        label: "GitHub do projeto",
        href: "https://github.com/LMPrado-DZ23/juridico-ai",
        external: true,
      },
      {
        label: "Site · Central de ajuda",
        href: "https://dz23juridico.com.br/ajuda",
        external: true,
      },
    ],
  },
] as const;

export function PublicFooter() {
  return (
    <footer className="bg-[#071827] text-slate-200">
      <div className="mx-auto max-w-7xl px-5 pb-5 pt-12 sm:pt-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
          <div className="max-w-sm">
            <a
              href="/"
              aria-label="DZ23 Jurídico.IA — início"
              className="inline-flex min-h-11 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#071827]"
            >
              <img
                src="/dz23-juridico-mark-160.webp"
                width="160"
                height="212"
                alt=""
                className="h-10 w-10 object-contain"
              />
              <span className="text-lg font-bold tracking-tight text-white">DZ23 Jurídico.IA</span>
            </a>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Processos, evidências e estratégias jurídicas em uma experiência de trabalho com
              revisão humana.
            </p>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-sm font-bold text-blue-300">{column.title}</h2>
              <ul className="mt-3 space-y-1">
                {column.links.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target={"external" in item && item.external ? "_blank" : undefined}
                      rel={"external" in item && item.external ? "noopener noreferrer" : undefined}
                      className="inline-flex min-h-10 items-center text-sm text-slate-300 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    >
                      {item.label}
                      {(("external" in item && item.external) ||
                        item.href.startsWith("mailto:")) && (
                        <ArrowUpRight aria-hidden="true" className="ml-1 h-3.5 w-3.5" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <ul
          aria-label="Informações do produto"
          className="mt-9 grid gap-3 border-y border-white/10 py-5 text-xs text-slate-300 sm:grid-cols-3"
        >
          <li className="flex items-center gap-2">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-300" />
            Revisão profissional prevista nos fluxos
          </li>
          <li className="flex items-center gap-2">
            <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-300" />A demonstração
            usa dados sintéticos
          </li>
          <li className="flex items-center gap-2">
            <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-300" />
            Operações reais aguardam conexão ao backend
          </li>
        </ul>

        <div className="flex flex-col gap-3 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 DZ23 Jurídico.IA</span>
          <span>Plataforma web em preparação para integração e homologação.</span>
        </div>
      </div>
    </footer>
  );
}
