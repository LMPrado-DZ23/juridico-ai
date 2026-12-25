import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PublicFooter } from "./PublicFooter";
import "../../routes/public-site.css";

const mobileLinks = [
  { to: "/precos", label: "Preços" },
  { to: "/ajuda", label: "Ajuda" },
  { to: "/demo", label: "Demonstração" },
  { to: "/piloto", label: "Piloto" },
] as const;

export function PublicPageShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuHadFocus = useRef(false);
  const desktopStart = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia?.("(min-width: 768px)");
    function handleBreakpoint() {
      if (!desktop?.matches) return;
      const focusInMenu =
        menuRef.current?.contains(document.activeElement) ||
        (document.activeElement === document.body && menuHadFocus.current);
      setMenuOpen(false);
      if (focusInMenu) desktopStart.current?.focus();
    }
    handleBreakpoint();
    desktop?.addEventListener?.("change", handleBreakpoint);
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target))
        setMenuOpen(false);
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
      desktop?.removeEventListener?.("change", handleBreakpoint);
    };
  }, [menuOpen]);
  return (
    <div data-site-publico className="min-h-screen bg-[#f7f5f1] text-[#10263a]">
      <header className="sticky top-0 z-40 border-b border-slate-300 bg-[#f7f5f1]">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 lg:px-8">
          <Link to="/" aria-label="DZ23 Jurídico.IA — início">
            <img
              src="/dz23-juridico-logo.webp"
              alt="DZ23 Jurídico.IA"
              width={800}
              height={253}
              className="h-10 w-auto max-w-[160px] object-contain"
            />
          </Link>
          <nav aria-label="Navegação pública" className="hidden items-center gap-4 md:flex">
            {(
              [
                ["/precos", "Preços"],
                ["/ajuda", "Ajuda"],
                ["/demo", "Demonstração"],
              ] as const
            ).map(([to, label]) => (
              <Link
                key={to}
                ref={to === "/precos" ? desktopStart : undefined}
                to={to}
                className="inline-flex min-h-11 items-center text-sm hover:underline"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div
            ref={menuRef}
            className="relative md:hidden"
            onFocusCapture={() => {
              menuHadFocus.current = true;
            }}
            onBlurCapture={(event) => {
              if (event.relatedTarget || !window.matchMedia?.("(min-width: 768px)").matches)
                menuHadFocus.current = false;
            }}
          >
            <button
              ref={triggerRef}
              type="button"
              disabled={!hydrated}
              aria-expanded={menuOpen}
              aria-controls="public-mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex min-h-12 items-center rounded-md border border-slate-400 px-3 font-semibold focus-visible:ring-2"
            >
              Menu
            </button>
            <nav
              id="public-mobile-navigation"
              hidden={!menuOpen}
              aria-label="Navegação pública móvel"
              className="absolute right-0 top-full z-50 min-w-40 bg-white p-2 shadow-md"
            >
              {mobileLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center px-3 hover:underline"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <Link
            to="/piloto"
            className="hidden min-h-11 items-center rounded-md bg-[#10263a] px-4 text-sm font-semibold text-white sm:inline-flex"
          >
            Solicitar acesso ao piloto
          </Link>
        </div>
      </header>
      {children}
      <PublicFooter />
    </div>
  );
}
