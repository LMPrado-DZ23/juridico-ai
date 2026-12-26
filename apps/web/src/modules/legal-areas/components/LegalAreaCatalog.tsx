import { ArrowUpRight, CheckCircle2, Clock3, Layers3 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  getLegalAreaStatusLabel,
  LEGAL_AREA_CATALOG,
  type LegalAreaDefinition,
} from "../config/legal-areas";

type LegalAreaCatalogProps = {
  compact?: boolean;
  limit?: number;
};

function StatusBadge({ area }: { area: LegalAreaDefinition }) {
  const isPilot = area.status === "piloto";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
        isPilot
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-amber-200 bg-amber-50 text-amber-700"
      }`}
    >
      {isPilot ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
      {getLegalAreaStatusLabel(area.status)}
    </span>
  );
}

export function LegalAreaCatalog({ compact = false, limit }: LegalAreaCatalogProps) {
  const areas = limit ? LEGAL_AREA_CATALOG.slice(0, limit) : LEGAL_AREA_CATALOG;

  return (
    <div
      className={
        compact
          ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          : "grid gap-5 md:grid-cols-2 lg:grid-cols-3"
      }
    >
      {areas.map((area) => (
        <article
          key={area.id}
          className={`flex h-full flex-col border bg-white p-6 shadow-sm ${
            area.status === "piloto" ? "border-violet-300" : "border-slate-200"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center bg-[#10263a] text-white">
              <Layers3 className="h-5 w-5" aria-hidden="true" />
            </div>
            <StatusBadge area={area} />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-violet-700">
            {area.family}
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#10263a]">{area.name}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">{area.summary}</p>
          <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
            {area.capabilities.map((capability) => (
              <li key={capability} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                {capability}
              </li>
            ))}
          </ul>
          {area.status === "piloto" && (
            <Link
              to="/auth/register"
              aria-label={`Solicitar acesso à área ${area.name}`}
              className="mt-6 inline-flex items-center text-sm font-semibold text-[#173b59] hover:text-violet-700"
            >
              Solicitar acesso <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}
