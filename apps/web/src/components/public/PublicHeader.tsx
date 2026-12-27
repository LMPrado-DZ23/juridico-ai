import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export function PublicHeader() {
  const [hydrated, setHydrated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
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
    ["Plataforma", "/#plataforma"],
    ["Como funciona", "/#como-funciona"],
    ["Segurança", "/#governanca"],
    ["Áreas", "/#areas-juridicas"],
  ];
  const pageLinks = [
    ["/precos", "Preços"],
    ["/ajuda", "Ajuda"],
    ["/demo", "Demonstração"],
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-[#d9dee5] bg-[#f7f5f1]">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 lg:px-8">
        <a href="/" aria-label="DZ23 Jurídico.IA — início" className="shrink-0">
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
              ref={href === "/#plataforma" ? desktopStart : undefined}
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
          onClick={() => {
            menu.current?.showModal();
            setMenuOpen(menu.current?.open ?? false);
          }}
          disabled={!hydrated}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-md text-[#10263a] focus-visible:outline-2 focus-visible:outline-blue-700 xl:hidden"
          aria-label="Abrir menu"
        >
          <Menu aria-hidden="true" />
        </button>
      </div>
      <dialog
        ref={menu}
        id={menuId}
        onClose={() => setMenuOpen(false)}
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
