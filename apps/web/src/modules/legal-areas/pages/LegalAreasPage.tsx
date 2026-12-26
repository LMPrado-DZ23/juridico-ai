import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { LegalAreaCatalog } from "../components/LegalAreaCatalog";

export function LegalAreasPage() {
  return (
    <PublicPageShell>
      <main className="min-h-screen bg-[#f5f7fb] px-5 py-12 text-[#10263a] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:text-[#10263a]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Voltar ao início
          </Link>
          <div className="mt-12 max-w-3xl">
            <h1 className="font-serif text-[clamp(2.5rem,4vw,4rem)] font-semibold leading-tight">
              Uma plataforma para todo o setor jurídico.
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
              Especialidades conectadas por processos, documentos e governança. O piloto contempla
              cível, consumo e JEC.
            </p>
          </div>
          <div className="mt-8 flex items-start gap-4 rounded-md border border-violet-200 bg-white p-5 text-sm leading-6 text-slate-600 shadow-sm">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" aria-hidden="true" />
            <p className="max-w-3xl">
              O catálogo representa a cobertura planejada do produto. “Planejada” não significa
              integração ou fluxo operacional disponível; cada área precisa de contratos,
              permissões, testes e homologação próprios.
            </p>
          </div>
          <section className="mt-16" aria-labelledby="catalogo-areas">
            <div className="mb-7 border-b border-slate-200 pb-5">
              <h2 id="catalogo-areas" className="text-2xl font-semibold tracking-tight">
                Catálogo de áreas jurídicas
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Um mapa único para orientar produto, navegação e evolução sem misturar visão futura
                com funcionalidades já verificadas.
              </p>
            </div>
            <LegalAreaCatalog />
          </section>
        </div>
      </main>
    </PublicPageShell>
  );
}
