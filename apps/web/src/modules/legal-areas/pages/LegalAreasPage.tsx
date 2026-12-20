import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LegalAreaCatalog } from "../components/LegalAreaCatalog";

export function LegalAreasPage() {
  return (
    <main className="min-h-screen bg-[#f5f7fb] px-5 py-12 text-[#10263a] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-[#10263a]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao início
        </Link>
        <div className="mt-12 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-700">
            Arquitetura multiespecialidade
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Uma plataforma para todo o setor jurídico.
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
            O DZ23 organiza especialidades diferentes sobre uma base comum de identidade,
            evidências, processos, documentos, pesquisa e governança. O piloto atual é cível,
            consumo e JEC; as demais áreas entram por homologação progressiva.
          </p>
        </div>
        <div className="mt-8 flex items-start gap-3 border-l-2 border-violet-500 bg-white p-4 text-sm leading-6 text-slate-600 shadow-sm">
          <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-violet-700" />
          <p>
            O catálogo representa a cobertura planejada do produto. “Planejada” não significa
            integração ou fluxo operacional disponível; cada área precisa de contratos, permissões,
            testes e homologação próprios.
          </p>
        </div>
        <section className="mt-12" aria-labelledby="catalogo-areas">
          <div className="mb-6">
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
  );
}
