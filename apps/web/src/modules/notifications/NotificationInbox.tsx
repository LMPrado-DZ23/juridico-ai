import { useCallback, useEffect, useRef, useState } from "react";

export type InboxItem = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
};
export interface InboxPort {
  // O adaptador deve usar a sessão e a empresa verificadas pelo servidor.
  list(
    cursor: string | undefined,
    signal: AbortSignal,
  ): Promise<{ items: InboxItem[]; next?: string }>;
  markRead(id: string, signal: AbortSignal): Promise<void>;
}

export function NotificationInbox({ port }: { port?: InboxPort }) {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [next, setNext] = useState<string>();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [message, setMessage] = useState("");
  const controller = useRef<AbortController | null>(null);

  const load = useCallback(
    async (cursor?: string) => {
      if (!port) return;
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      setStatus("loading");
      try {
        const page = await port.list(cursor, current.signal);
        if (current.signal.aborted) return;
        setItems((previous) =>
          cursor
            ? [...previous, ...page.items.filter((item) => !previous.some((p) => p.id === item.id))]
            : page.items,
        );
        setNext(page.next);
        setStatus("ready");
      } catch {
        if (!current.signal.aborted) setStatus("error");
      }
    },
    [port],
  );

  useEffect(() => {
    setItems([]);
    setNext(undefined);
    setMessage("");
    if (port) void load();
    return () => controller.current?.abort();
  }, [port, load]);

  async function markRead(id: string) {
    if (!port || !controller.current || controller.current.signal.aborted) return;
    const signal = controller.current.signal;
    setMessage("");
    try {
      await port.markRead(id, signal);
      if (signal.aborted) return;
      setItems((previous) =>
        previous.map((item) => (item.id === id ? { ...item, read: true } : item)),
      );
      setMessage("Aviso marcado como lido.");
    } catch {
      if (!signal.aborted) setMessage("Não foi possível marcar o aviso como lido.");
    }
  }

  return (
    <section
      className="space-y-3 rounded-md border border-border p-5"
      aria-label="Caixa de notificações"
    >
      <h2 className="text-lg font-semibold">Caixa de avisos</h2>
      {!port ? (
        <p role="status">A consulta de avisos aguarda a conexão segura com o servidor.</p>
      ) : (
        <>
          {status === "loading" && <p role="status">Carregando avisos…</p>}
          {status === "error" && (
            <p role="alert">
              Não foi possível carregar os avisos.{" "}
              <button type="button" className="underline" onClick={() => void load()}>
                Tentar novamente
              </button>
            </p>
          )}
          {status === "ready" && items.length === 0 && <p>Nenhum aviso disponível.</p>}
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="border-t border-border pt-3">
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-sm">{item.description}</p>
                <time className="text-xs text-muted-foreground" dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString("pt-BR")}
                </time>
                {!item.read && (
                  <button
                    type="button"
                    className="ml-3 min-h-11 underline"
                    onClick={() => void markRead(item.id)}
                  >
                    Marcar como lido
                  </button>
                )}
              </li>
            ))}
          </ul>
          {next && status === "ready" && (
            <button type="button" className="min-h-11 underline" onClick={() => void load(next)}>
              Carregar mais
            </button>
          )}
          <p role="status" aria-live="polite">
            {message}
          </p>
        </>
      )}
    </section>
  );
}
