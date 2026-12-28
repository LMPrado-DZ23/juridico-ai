import { CheckCircle2, CircleHelp, AlertTriangle, XCircle } from "lucide-react";
import type { EstadoCitacao } from "@/modules/legal-process/contracts/evidence-matrix";

type Tone = "positive" | "neutral" | "warning" | "negative";
const appearance = {
  positive: { icon: CheckCircle2, color: "bg-green-100 text-green-900" },
  neutral: { icon: CircleHelp, color: "bg-slate-100 text-slate-800" },
  warning: { icon: AlertTriangle, color: "bg-amber-100 text-amber-950" },
  negative: { icon: XCircle, color: "bg-red-100 text-red-900" },
} satisfies Record<Tone, { icon: typeof CheckCircle2; color: string }>;

const citationTones = {
  CONFIRMADA: "positive",
  SUBSTITUÍVEL: "warning",
  FORÇADA: "negative",
  INEXISTENTE: "negative",
  REVOGADA: "negative",
  CONTRADITÓRIA: "negative",
  INDISPONÍVEL: "neutral",
  "NÃO CONFIRMADA": "warning",
} satisfies Record<EstadoCitacao, Tone>;

/** Apresentação visual de um estado recebido. Não valida citações nem libera exportação. */
export function SemanticSeal({ state }: { state: EstadoCitacao }) {
  const known = Object.hasOwn(citationTones, state);
  const { icon: Icon, color } = appearance[known ? citationTones[state] : "neutral"];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-sm font-semibold ${color}`}
    >
      <Icon size={16} aria-hidden="true" />
      {known ? state : "Estado indisponível"}
    </span>
  );
}
