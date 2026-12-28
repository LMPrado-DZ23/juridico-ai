import { useEffect, useRef, useState } from "react";
import { ApiClientError } from "@/services/api-client";
import { useConfirmedDeadlines, useProcessIdentity } from "../hooks/use-process";

export function ConfirmedDeadlinesPanel({ caseId }: { caseId: string }) {
  const identity = useProcessIdentity();
  if (!identity.ready || !identity.userId || !identity.companyId) return <p role="status">Valide a sessão para consultar prazos.</p>;
  return (
    <DeadlinePanel
      key={[identity.userId, identity.companyId, caseId].join(":")}
      caseId={caseId}
      storageKey={`dz23-deadline-intent:${encodeURIComponent(identity.userId)}:${encodeURIComponent(identity.companyId)}:${encodeURIComponent(caseId)}`}
    />
  );
}

function readIntent(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveIntent(key: string, id: string | null) {
  try {
    if (id) sessionStorage.setItem(key, id);
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    /* Armazenamento indisponível: a tentativa permanece na memória. */
    return false;
  }
}

function DeadlinePanel({ caseId, storageKey }: { caseId: string; storageKey: string }) {
  const [offset, setOffset] = useState(0);
  const { query, action } = useConfirmedDeadlines(caseId, offset);
  const canConfirm = !query.isError && query.data?.can_confirm === true;
  useEffect(() => {
    if (query.isSuccess && query.data && offset > 0 && offset >= query.data.total) {
      setOffset(Math.max(0, Math.floor((query.data.total - 1) / 100) * 100));
    }
  }, [offset, query.isSuccess, query.data]);
  const accessError = (error: unknown) =>
    error instanceof ApiClientError &&
    ["unauthorized", "forbidden", "conflict"].includes(error.kind);
  const errorMessage = (error: unknown) =>
    error instanceof ApiClientError
      ? error.kind === "unauthorized"
        ? "Entre novamente para consultar ou confirmar prazos."
        : error.kind === "forbidden"
          ? "Sua conta não tem permissão para esta operação."
          : error.kind === "conflict"
            ? "Houve um conflito de contexto ou de confirmação. Atualize a sessão e confira os prazos."
            : "O resultado pode ser incerto. Confira os prazos antes de repetir."
      : "Não foi possível concluir. Confira os prazos antes de repetir.";
  const [date, setDate] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [revoke, setRevoke] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [pendingId, setPendingId] = useState(() => readIntent(storageKey));
  const [storageAvailable, setStorageAvailable] = useState(true);
  const pending = useRef<{ id: string; date?: string } | null>(
    pendingId ? { id: pendingId } : null,
  );
  function submit() {
    if (!date || !confirmed || action.isPending) return;
    if (pending.current && !pending.current.date) {
      setNotice("Confira os registros e encerre a tentativa recuperada antes de criar outra.");
      return;
    }
    if (pending.current?.date && pending.current.date !== date) {
      setNotice("Confira e encerre a tentativa anterior antes de alterar a data.");
      return;
    }
    pending.current = { id: pending.current?.id ?? crypto.randomUUID(), date };
    const intent = { id: pending.current.id, date };
    setStorageAvailable(saveIntent(storageKey, intent.id));
    setPendingId(intent.id);
    setNotice("");
    action.mutate(intent, {
      onSuccess: () => {
        pending.current = null;
        saveIntent(storageKey, null);
        setPendingId(null);
        setDate("");
        setConfirmed(false);
        setNotice("Prazo confirmado.");
      },
    });
  }
  function revokeDeadline(id: string) {
    setNotice("");
    action.mutate(
      { revoke: id },
      {
        onSuccess: () => {
          setRevoke(null);
          setNotice("Confirmação revogada.");
        },
      },
    );
  }
  return (
    <section aria-label="Prazos confirmados" className="space-y-4 rounded-lg border bg-card p-5">
      <h2 className="text-lg font-semibold">Prazos confirmados</h2>
      <p className="text-sm text-muted-foreground">
        Somente datas confirmadas por advogado entram no filtro. Confira a fonte e a contagem antes
        de confirmar.
      </p>
      {query.isLoading ? (
        <p role="status">Carregando prazos…</p>
      ) : query.isError ? (
        <div role="alert">
          {errorMessage(query.error)}{" "}
          {!accessError(query.error) && (
            <button
              type="button"
              className="min-h-11 underline"
              onClick={() => void query.refetch()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      ) : !query.data?.items.length ? (
        <p>Nenhum prazo confirmado.</p>
      ) : (
        <ul className="space-y-2">
          {query.data.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-3 border-b py-2">
              <span>{item.due_date.split("-").reverse().join("/")}</span>
              {canConfirm &&
                (revoke === item.id ? (
                  <>
                    <button
                      type="button"
                      disabled={action.isPending}
                      className="min-h-11 underline"
                      onClick={() => revokeDeadline(item.id)}
                    >
                      Confirmar revogação
                    </button>
                    <button
                      type="button"
                      className="min-h-11 underline"
                      onClick={() => setRevoke(null)}
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="min-h-11 underline"
                    onClick={() => {
                      action.reset();
                      setRevoke(item.id);
                    }}
                  >
                    Revogar
                  </button>
                ))}
            </li>
          ))}
        </ul>
      )}
      {query.data && (offset > 0 || query.data.total > 100) && (
        <nav aria-label="Páginas de prazos" className="flex items-center gap-3">
          <button
            type="button"
            className="min-h-11 underline"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - 100))}
          >
            Anterior
          </button>
          <span>
            {offset + 1}–{Math.min(offset + 100, query.data.total)} de {query.data.total}
          </span>
          <button
            type="button"
            className="min-h-11 underline"
            disabled={offset + 100 >= query.data.total}
            onClick={() => setOffset(offset + 100)}
          >
            Próxima
          </button>
        </nav>
      )}
      {canConfirm && (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label className="grid gap-1 text-sm">
            Data do prazo
            <input
              type="date"
              required
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setConfirmed(false);
                action.reset();
              }}
              className="min-h-11 rounded-md border bg-background px-3"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              required
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            Conferi a data e confirmo este prazo.
          </label>
          <button
            type="submit"
            disabled={!date || !confirmed || action.isPending}
            className="min-h-11 rounded-md border px-4"
          >
            Confirmar prazo
          </button>
        </form>
      )}
      {action.isError && <p role="alert">{errorMessage(action.error)}</p>}
      {pendingId && !action.isPending && (
        <div className="space-y-2 text-sm">
          {!storageAvailable && (
            <p role="alert">
              A recuperação após recarga está indisponível neste navegador. Confira o resultado
              antes de sair desta tela.
            </p>
          )}
          <p>
            Há uma tentativa de confirmação pendente nesta aba. Confira o processo e os registros
            antes de repetir ou encerrar a tentativa.
          </p>
          <button
            type="button"
            className="min-h-11 underline"
            onClick={() => {
              pending.current = null;
              saveIntent(storageKey, null);
              setPendingId(null);
              setNotice("Tentativa encerrada. Confira os registros antes de criar outra.");
            }}
          >
            Encerrar tentativa pendente
          </button>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
