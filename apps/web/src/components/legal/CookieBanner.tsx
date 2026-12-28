import { useEffect, useId, useRef, useState } from "react";

/** As preferências são abertas por iniciativa do usuário. Não há cookies analíticos ativos. */
export function CookiePreferencesButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [enhanced, setEnhanced] = useState(false);
  useEffect(() => setEnhanced(true), []);
  return (
    <>
      <a
        href="/privacidade#preferencias"
        data-enhanced={enhanced ? "true" : undefined}
        className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-300"
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          if (!enhanced || !dialog.current?.showModal) return;
          event.preventDefault();
          dialog.current.showModal();
        }}
      >
        Preferências de privacidade
      </a>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto max-w-md rounded-lg border border-border bg-card p-6 text-card-foreground shadow-lg backdrop:bg-black/40"
      >
        <h2 id={titleId} className="text-lg font-semibold">
          Preferências de privacidade
        </h2>
        <p className="mt-3 text-sm">
          Cookies analíticos não estão ativos nesta versão. As tecnologias necessárias ao
          funcionamento do serviço são descritas na{" "}
          <a href="/privacidade" className="underline underline-offset-2">
            Política de Privacidade
          </a>
          .
        </p>
        <form method="dialog" className="mt-4">
          <button className="min-h-11 rounded-md border border-border px-4">Fechar</button>
        </form>
      </dialog>
    </>
  );
}
