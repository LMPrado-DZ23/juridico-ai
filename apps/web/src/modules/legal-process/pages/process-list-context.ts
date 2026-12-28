import type { ProcessConfirmedDeadlineFilter } from "@dz23/contracts";
import { legacySessionSignal } from "@/integrations/supabase/client";

export type ProcessListContext = {
  search: string;
  filters: { status: string; priority: string; court: string };
  deadline?: ProcessConfirmedDeadlineFilter;
  assunto?: { id: string; name: string };
  responsavel?: { id: string; full_name: string };
};

let saved: { scope: string; value: ProcessListContext; release: () => void } | undefined;

export function clearProcessListContext() {
  saved?.release();
  saved = undefined;
}

export function saveProcessListContext(scope: string, value: ProcessListContext) {
  clearProcessListContext();
  const signal = legacySessionSignal();
  if (signal.aborted) return;
  const clear = () => clearProcessListContext();
  signal.addEventListener("abort", clear, { once: true });
  saved = { scope, value, release: () => signal.removeEventListener("abort", clear) };
}

export function readProcessListContext(scope: string): ProcessListContext | undefined {
  return saved?.scope === scope ? saved.value : undefined;
}

export function updateProcessListContext(scope: string, value: ProcessListContext) {
  if (saved?.scope === scope) saved.value = value;
}

export function discardProcessListContextUnless(scope: string | null) {
  if (saved && saved.scope !== scope) clearProcessListContext();
}
