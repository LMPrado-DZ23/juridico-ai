import { useId, useState } from "react";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { MatrizPayloadSchema } from "../contracts/evidence-matrix";

const MatrixSnapshotSchema = z.object({
  processId: z.string().min(1),
  matrix: MatrizPayloadSchema,
});
export type MatrixSnapshot = z.infer<typeof MatrixSnapshotSchema>;

const labels = {
  documentado: "Documentado",
  alegado: "Alegado",
  inferido: "Inferido",
  contraditorio: "Contraditório",
  ausente: "Ausente",
} as const;
type State = keyof typeof labels;
const viewButtonClass =
  "rounded border px-3 py-2 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** O consumidor autorizado fornece o retorno validado. Sem integração, não há dados de autos. */
export function EvidenceViews({
  processId,
  snapshot,
  initialView = "matriz",
}: {
  processId: string;
  snapshot?: MatrixSnapshot;
  initialView?: "matriz" | "angulos";
}) {
  const online = useOnlineStatus();
  const parsed = snapshot && MatrixSnapshotSchema.safeParse(snapshot);
  const matrix =
    online && parsed?.success && parsed.data.processId === processId ? parsed.data.matrix : null;
  const [filter, setFilter] = useState<State | "todos">("todos");
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"matriz" | "angulos">(initialView);
  const panelId = useId();
  const validCells =
    matrix?.celulas.filter(
      (cell) =>
        matrix.alegacoes.some((claim) => claim.id === cell.alegacao_id) &&
        matrix.provas.some((proof) => proof.id === cell.prova_id),
    ) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Provas e ângulos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Examine a relação entre alegações e provas. A classificação e as fontes vêm do servidor.
        </p>
        {!matrix ? (
          <div role="status" className="rounded-md border p-4 text-sm">
            {!online
              ? "Sem conexão. A matriz está indisponível offline."
              : "Indisponível até a homologação da integração. Nenhuma prova foi carregada."}
          </div>
        ) : (
          <>
            {matrix.autos_incompletos && <p role="status">{matrix.autos_incompletos}</p>}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Visão da matriz">
              <button
                type="button"
                aria-pressed={view === "matriz"}
                className={viewButtonClass}
                onClick={() => {
                  setView("matriz");
                }}
              >
                Matriz
              </button>
              <button
                type="button"
                aria-pressed={view === "angulos"}
                className={viewButtonClass}
                onClick={() => {
                  setView("angulos");
                }}
              >
                Relações por estado
              </button>
            </div>
            {view === "matriz" ? (
              <>
                <label className="grid gap-1 text-sm">
                  Estado da relação
                  <select
                    className="rounded border bg-background p-2"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as State | "todos")}
                  >
                    <option value="todos">Todos</option>
                    {Object.entries(labels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {!matrix.alegacoes.length || !matrix.provas.length ? (
                  <p role="status">Nenhuma alegação ou prova disponível para esta matriz.</p>
                ) : !validCells.length ? (
                  <p role="status">Nenhuma relação válida registrada nesta matriz.</p>
                ) : (
                  <div className="space-y-3">
                    {matrix.alegacoes.map((claim) => {
                      const cells = validCells.filter(
                        (c) =>
                          c.alegacao_id === claim.id && (filter === "todos" || c.estado === filter),
                      );
                      if (!cells.length) return null;
                      return (
                        <section key={claim.id} className="rounded-md border p-3">
                          <h3 className="font-medium">{claim.texto}</h3>
                          {cells.map((cell, index) => (
                            <div key={index} className="mt-2 border-t pt-2 text-sm">
                              <p>{matrix.provas.find((p) => p.id === cell.prova_id)?.titulo}</p>
                              <Badge variant="outline">{labels[cell.estado]}</Badge>
                              <p>{cell.justificativa || "Justificativa não informada"}</p>
                              <p>
                                {cell.fonte || "Fonte não informada"} ·{" "}
                                {cell.pagina == null
                                  ? "Página não informada"
                                  : `Página ${cell.pagina}`}{" "}
                                · {cell.versao || "Versão não informada"}
                              </p>
                            </div>
                          ))}
                        </section>
                      );
                    })}
                    {!validCells.some((c) => filter === "todos" || c.estado === filter) && (
                      <p role="status">Nenhuma relação encontrada para este filtro.</p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <section className="space-y-3">
                <h3 className="font-medium">Relações por estado</h3>
                <p className="text-sm">
                  Agrupamento das relações registradas para revisão humana. Os estados não
                  representam uma conclusão do julgador.
                </p>
                {(["documentado", "contraditorio", "ausente", "inferido", "alegado"] as const).map(
                  (state) => {
                    const cells = validCells.filter((c) => c.estado === state);
                    const id = `${panelId}-${state}`;
                    return (
                      <div key={state} className="rounded border p-3">
                        <button
                          type="button"
                          className="rounded font-medium underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          aria-expanded={selected === state}
                          aria-controls={id}
                          onClick={() => setSelected(selected === state ? null : state)}
                        >
                          {labels[state]} — relações
                        </button>
                        <div id={id} hidden={selected !== state}>
                          {selected === state &&
                            (cells.length ? (
                              cells.map((cell, i) => (
                                <p key={i} className="text-sm">
                                  {matrix.alegacoes.find((a) => a.id === cell.alegacao_id)?.texto} ·{" "}
                                  {cell.fonte || "Fonte não informada"} ·{" "}
                                  {cell.pagina == null
                                    ? "Página não informada"
                                    : `Página ${cell.pagina}`}
                                </p>
                              ))
                            ) : (
                              <p>Sem relações registradas neste estado.</p>
                            ))}
                        </div>
                      </div>
                    );
                  },
                )}
              </section>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
