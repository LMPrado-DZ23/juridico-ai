import { useState } from "react";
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
            <div className="flex flex-wrap gap-2" aria-label="Visão da matriz">
              <button
                type="button"
                aria-pressed={view === "matriz"}
                className="rounded border px-3 py-2"
                onClick={() => {
                  setView("matriz");
                  setSelected(null);
                }}
              >
                Matriz
              </button>
              <button
                type="button"
                aria-pressed={view === "angulos"}
                className="rounded border px-3 py-2"
                onClick={() => {
                  setView("angulos");
                  setSelected(null);
                }}
              >
                Ângulos simulados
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
                ) : (
                  <div className="space-y-3">
                    {matrix.alegacoes.map((claim) => {
                      const cells = matrix.celulas.filter(
                        (c) =>
                          c.alegacao_id === claim.id &&
                          matrix.provas.some((p) => p.id === c.prova_id) &&
                          (filter === "todos" || c.estado === filter),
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
                    {!matrix.celulas.some(
                      (c) =>
                        (filter === "todos" || c.estado === filter) &&
                        matrix.alegacoes.some((a) => a.id === c.alegacao_id) &&
                        matrix.provas.some((p) => p.id === c.prova_id),
                    ) && <p role="status">Nenhuma relação encontrada para este filtro.</p>}
                  </div>
                )}
              </>
            ) : (
              <section className="space-y-3">
                <h3 className="font-medium">Ângulos simulados</h3>
                <p className="text-sm">
                  Visão simulada para revisão humana. Explore as relações registradas sem atribuir
                  uma conclusão ao julgador.
                </p>
                {(["documentado", "contraditorio", "ausente", "inferido", "alegado"] as const).map(
                  (state) => {
                    const cells = matrix.celulas.filter((c) => c.estado === state);
                    return (
                      <div key={state} className="rounded border p-3">
                        <button
                          type="button"
                          className="font-medium underline"
                          aria-expanded={selected === state}
                          onClick={() => setSelected(selected === state ? null : state)}
                        >
                          {labels[state]} — visão simulada
                        </button>
                        {selected === state &&
                          (cells.length ? (
                            cells.map((cell, i) => (
                              <p key={i} className="text-sm">
                                {matrix.alegacoes.find((a) => a.id === cell.alegacao_id)?.texto ||
                                  "Alegação não localizada"}{" "}
                                · {cell.fonte || "Fonte não informada"} ·{" "}
                                {cell.pagina == null
                                  ? "Página não informada"
                                  : `Página ${cell.pagina}`}
                              </p>
                            ))
                          ) : (
                            <p>Sem relações registradas neste estado.</p>
                          ))}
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
