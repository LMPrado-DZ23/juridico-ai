import { useId } from "react";
import type { z } from "zod";
import type { DraftVersionSchema } from "../contracts/draft";

export type ComparedDraftVersion = Readonly<z.infer<typeof DraftVersionSchema>>;

type Props = {
  previous: ComparedDraftVersion;
  current: ComparedDraftVersion;
};

type Change = { kind: "igual" | "removido" | "adicionado"; text: string };

const MAX_COMPARISON_CELLS = 40_000;

// A comparação por linhas preserva a ordem e as linhas vazias dos textos recebidos.
function compareLines(before: string[], after: string[]): Change[] {
  const lengths = Array.from({ length: before.length + 1 }, () =>
    new Uint32Array(after.length + 1),
  );
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      const row = lengths[i];
      const next = lengths[i + 1];
      if (!row || !next) throw new Error("Invalid comparison dimensions");
      row[j] =
        before[i] === after[j]
          ? 1 + (next[j + 1] ?? 0)
          : Math.max(next[j] ?? 0, row[j + 1] ?? 0);
    }
  }

  const changes: Change[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    if (i < before.length && j < after.length && before[i] === after[j]) {
      changes.push({ kind: "igual", text: before[i++] ?? "" });
      j++;
    } else if (
      i < before.length &&
      (j === after.length || (lengths[i + 1]?.[j] ?? 0) >= (lengths[i]?.[j + 1] ?? 0))
    ) {
      changes.push({ kind: "removido", text: before[i++] ?? "" });
    } else {
      changes.push({ kind: "adicionado", text: after[j++] ?? "" });
    }
  }
  return changes;
}

export function DraftVersionComparison({ previous, current }: Props) {
  const headingId = useId();

  if (
    !previous.id ||
    !current.id ||
    !previous.draft_id ||
    previous.draft_id !== current.draft_id ||
    previous.id === current.id ||
    previous.version === current.version
  ) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Não foi possível comparar. Selecione duas versões distintas da mesma minuta.
      </p>
    );
  }

  const before = previous.content.split(/\r?\n/);
  const after = current.content.split(/\r?\n/);
  const identical = previous.content === current.content;
  const tooLarge = (before.length + 1) * (after.length + 1) > MAX_COMPARISON_CELLS;

  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="font-serif text-xl font-semibold">
        Comparar versões
      </h2>
      <p className="text-sm text-muted-foreground">
        Versão {previous.version} e versão {current.version}.
      </p>
      {identical ? (
        <>
          <p role="status">Os textos das versões são iguais.</p>
          <pre className="whitespace-pre-wrap break-words text-sm">{current.content}</pre>
        </>
      ) : tooLarge ? (
        <>
          <p role="status">
            Os textos são extensos para a comparação por linhas. Os dois textos estão disponíveis
            abaixo.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {[previous, current].map((version) => (
              <section key={version.id} className="min-w-0 space-y-2">
                <h3 className="font-medium">Versão {version.version}</h3>
                <pre className="whitespace-pre-wrap break-words text-sm">{version.content}</pre>
              </section>
            ))}
          </div>
        </>
      ) : (
        <ul aria-label="Diferenças entre versões" className="space-y-1 text-sm">
          {compareLines(before, after).map((change, index) => (
            <li key={index} className="whitespace-pre-wrap break-words rounded px-2 py-1">
              {change.kind === "removido" ? (
                <>
                  <span className="font-medium">Removido na versão {current.version}: </span>
                  <del>{change.text || "(linha vazia)"}</del>
                </>
              ) : change.kind === "adicionado" ? (
                <>
                  <span className="font-medium">Adicionado na versão {current.version}: </span>
                  <ins>{change.text || "(linha vazia)"}</ins>
                </>
              ) : (
                <>
                  <span className="font-medium">Sem alteração: </span>
                  {change.text || "(linha vazia)"}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
