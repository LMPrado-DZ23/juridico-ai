import { useState } from "react";

export type SimulatedLegalAngle = {
  id: string;
  titulo: string;
  perspectiva: string;
  argumentos: readonly string[];
  referencias?: readonly string[];
};

/** Apresentação local de dados explicitamente simulados, fornecidos pelo consumidor. */
export function SimulatedAnglesView({ angles }: { angles: readonly SimulatedLegalAngle[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = angles.find((angle) => angle.id === selectedId) ?? angles[0];

  return (
    <section aria-label="Visões de ângulos jurídicos simuladas" className="space-y-4">
      <h2 className="text-lg font-semibold">Ângulos jurídicos — simulação</h2>
      <p className="text-sm">
        Conteúdo simulado para apresentação. Não representa análise dos autos.
      </p>
      {!selected ? (
        <p>Nenhuma visão simulada disponível.</p>
      ) : (
        <>
          <nav aria-label="Navegação entre visões simuladas" className="flex flex-wrap gap-2">
            {angles.map((angle) => (
              <button
                key={angle.id}
                type="button"
                aria-pressed={angle.id === selected.id}
                onClick={() => setSelectedId(angle.id)}
                className="rounded border px-3 py-2 aria-pressed:font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {angle.titulo}
              </button>
            ))}
          </nav>
          <article aria-label="Visão simulada selecionada" aria-live="polite" className="space-y-2">
            <h3 className="font-semibold">{selected.titulo}</h3>
            <p>{selected.perspectiva}</p>
            <h4 className="font-medium">Argumentos simulados</h4>
            {selected.argumentos.length ? (
              <ul className="list-disc pl-5">
                {selected.argumentos.map((argumento, index) => (
                  <li key={index}>{argumento}</li>
                ))}
              </ul>
            ) : (
              <p>Nenhum argumento informado.</p>
            )}
            <h4 className="font-medium">Referências informadas na simulação</h4>
            {selected.referencias?.length ? (
              <ul className="list-disc pl-5">
                {selected.referencias.map((referencia, index) => (
                  <li key={index}>{referencia}</li>
                ))}
              </ul>
            ) : (
              <p>Nenhuma referência informada.</p>
            )}
          </article>
        </>
      )}
    </section>
  );
}
