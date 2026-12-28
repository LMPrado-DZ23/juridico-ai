import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

export function PublicNotFoundPage() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-[#10263a] sm:py-20">
      <div className="mx-auto max-w-2xl">
        <p className="font-semibold">DZ23 Jurídico.IA · Erro 404</p>
        <h1 ref={heading} tabIndex={-1} className="mt-4 font-serif text-4xl font-semibold">
          Página não encontrada
        </h1>
        <p className="mt-3 leading-7">
          O endereço pode ter mudado. Busque uma orientação ou escolha uma página pública.
        </p>
        <form
          role="search"
          action="/ajuda"
          method="get"
          className="mt-6 flex flex-wrap items-end gap-3"
        >
          <label className="grid flex-1 gap-2 font-medium">
            Buscar na ajuda
            <input
              type="search"
              maxLength={200}
              name="q"
              className="min-h-11 rounded-md border border-slate-400 bg-white px-3 focus-visible:outline-2"
            />
          </label>
          <button type="submit" className="public-action">
            Buscar
          </button>
        </form>
        <p className="mt-3 text-sm text-slate-600">
          Evite incluir nomes ou dados de processos na busca.
        </p>
        <nav aria-label="Páginas úteis" className="mt-6 flex flex-wrap gap-4">
          {(
            [
              ["/", "Voltar ao início"],
              ["/ajuda", "Central de ajuda"],
              ["/demo", "Demonstração"],
              ["/piloto", "Informações do piloto"],
            ] as const
          ).map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className="inline-flex min-h-11 items-center underline focus-visible:outline-2"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
