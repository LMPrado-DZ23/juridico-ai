import { useEffect, useRef, useState } from "react";
import {
  ProcessConfirmedDeadlineFilterSchema,
  type ProcessConfirmedDeadlineFilter,
} from "@dz23/contracts";
import { PROCESS_DEADLINE_CONTRACT_ENABLED } from "../types/deadline-filter";

export function ProcessDeadlineFilterNotice({
  value,
  onChange,
}: {
  value?: ProcessConfirmedDeadlineFilter;
  onChange: (range?: ProcessConfirmedDeadlineFilter) => void;
}) {
  const firstDate = useRef<HTMLInputElement>(null);
  const [from, setFrom] = useState(value?.prazo_confirmado_de ?? "");
  const [to, setTo] = useState(value?.prazo_confirmado_ate ?? "");
  const [error, setError] = useState("");
  const appliedFrom = value?.prazo_confirmado_de ?? "";
  const appliedTo = value?.prazo_confirmado_ate ?? "";
  useEffect(() => {
    setFrom(appliedFrom);
    setTo(appliedTo);
    setError("");
  }, [appliedFrom, appliedTo]);
  const edited = from !== appliedFrom || to !== appliedTo;
  if (!PROCESS_DEADLINE_CONTRACT_ENABLED) {
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium">Prazo confirmado</p>
        <p role="status" className="text-xs text-muted-foreground">
          Filtro indisponível até a confirmação do contrato da API. Nenhum filtro de prazo foi
          aplicado.
        </p>
      </div>
    );
  }
  function apply() {
    const parsed = ProcessConfirmedDeadlineFilterSchema.safeParse({
      ...(from ? { prazo_confirmado_de: from } : {}),
      ...(to ? { prazo_confirmado_ate: to } : {}),
    });
    if (!parsed.success) {
      setError(
        "Informe ao menos uma data civil válida. Se houver dois limites, o início deve ser anterior ou igual ao fim.",
      );
      return;
    }
    setError("");
    onChange(parsed.data as ProcessConfirmedDeadlineFilter);
  }
  function clear() {
    setFrom("");
    setTo("");
    setError("");
    onChange(undefined);
  }
  function discardChanges() {
    firstDate.current?.focus();
    setFrom(appliedFrom);
    setTo(appliedTo);
    setError("");
  }
  return (
    <fieldset className="space-y-2" aria-describedby="process-deadline-help">
      <legend className="text-sm font-medium">Prazo confirmado</legend>
      <p id="process-deadline-help" className="text-xs text-muted-foreground">
        Informe um ou ambos os limites. As datas são inclusivas e consideram somente prazos
        confirmados por pessoa e ainda vigentes. Sugestões e prazos revogados ficam de fora.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">
          Data inicial
          <input
            ref={firstDate}
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setError("");
            }}
            aria-invalid={!!error}
            aria-describedby={error ? "process-deadline-error" : undefined}
            className="min-h-10 rounded-md border bg-background px-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Data final
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setError("");
            }}
            aria-invalid={!!error}
            aria-describedby={error ? "process-deadline-error" : undefined}
            className="min-h-10 rounded-md border bg-background px-2"
          />
        </label>
        <button type="button" onClick={apply} className="min-h-10 rounded-md border px-3">
          Aplicar prazo
        </button>
        {edited && (
          <button type="button" onClick={discardChanges} className="min-h-10 underline">
            Descartar alterações de data
          </button>
        )}
        <button type="button" onClick={clear} className="min-h-10 underline">
          Limpar prazo
        </button>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {value
          ? `Filtro aplicado — ${appliedFrom || "sem início"} até ${appliedTo || "sem fim"}.`
          : "Nenhum filtro de prazo aplicado."}
        {edited && " Alterações ainda não aplicadas."}
      </p>
      {error && (
        <p id="process-deadline-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
