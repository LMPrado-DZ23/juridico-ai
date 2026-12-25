import { useEffect, useRef, useState } from "react";
import { approvalQueueForCompanySchema, type ApprovalQueueReadItem } from "@dz23/contracts";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { logoutLegacySession } from "@/services/auth/legacy-logout";
import { DraftVersionListSchema } from "../contracts/draft";

type Props = { userId: string; companyId: string };
type State =
  | { kind: "loading" }
  | { kind: "ready"; items: ApprovalQueueReadItem[] }
  | { kind: "unauthorized" | "forbidden" | "offline" | "invalid_response" | "unavailable" };

const messages = {
  unauthorized: "Sua sessão expirou. Entre novamente para consultar a fila.",
  forbidden: "Você não tem permissão para consultar a fila de aprovação.",
  offline: "Sem conexão com o serviço. A fila não pode ser consultada offline.",
  invalid_response: "A resposta da fila não corresponde ao contrato esperado.",
  unavailable: "A fila de aprovação está indisponível no momento.",
};

/** Consulta somente a versão solicitada e descarta respostas de outra minuta. */
function QueueVersion({ item, userId }: { item: ApprovalQueueReadItem; userId: string }) {
  const online = useOnlineStatus();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<
    { kind: "loading" } | { kind: "ready"; content: string } | { kind: "error" }
  >({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open || !online || !navigator.onLine) return;
    const controller = new AbortController();
    setState({ kind: "loading" });
    const schema = DraftVersionListSchema.refine((versions) => {
      const matches = versions.filter(
        (version) => version.draft_id === item.minuta_id && version.version === item.versao_exata,
      );
      return (
        versions.every((version) => version.draft_id === item.minuta_id) && matches.length === 1
      );
    });
    void apiRequest(`/api/v1/minutas/${encodeURIComponent(item.minuta_id)}/versoes`, {
      method: "GET",
      sensitive: true,
      expectedUserId: userId,
      schema,
      signal: controller.signal,
    }).then(
      (versions) => {
        const list = Array.isArray(versions) ? versions : versions.items;
        const version = list.find((entry) => entry.version === item.versao_exata);
        if (!controller.signal.aborted && version)
          setState({ kind: "ready", content: version.content });
      },
      () => {
        if (!controller.signal.aborted) setState({ kind: "error" });
      },
    );
    return () => controller.abort();
  }, [open, online, attempt, item.minuta_id, item.versao_exata, userId]);

  return (
    <div className="mt-3 space-y-2">
      <button
        type="button"
        aria-expanded={open}
        className="rounded-md border border-border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Fechar versão" : "Abrir versão exata"}
      </button>
      {open && (
        <div>
          {!online && <p role="status">Sem conexão para consultar a versão.</p>}
          {online && state.kind === "loading" && <p role="status">Carregando versão…</p>}
          {online && state.kind === "ready" && (
            <pre className="whitespace-pre-wrap break-words font-sans">{state.content}</pre>
          )}
          {online && state.kind === "error" && (
            <>
              <p role="alert">Não foi possível validar e abrir a versão solicitada.</p>
              <button
                type="button"
                className="underline"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Tentar abrir novamente
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function errorKind(error: unknown): Exclude<State["kind"], "loading" | "ready"> {
  if (error instanceof ApiClientError) {
    if (
      error.kind === "unauthorized" ||
      error.kind === "forbidden" ||
      error.kind === "offline" ||
      error.kind === "invalid_response"
    )
      return error.kind;
  }
  return "unavailable";
}

/** A identidade deve vir da sessão autenticada. A autorização permanece no servidor. */
export function ApprovalQueueView({ userId, companyId }: Props) {
  if (!userId || !companyId || userId !== userId.trim() || companyId !== companyId.trim()) {
    return <MissingIdentity />;
  }
  return (
    <ApprovalQueueContent
      key={JSON.stringify([userId, companyId])}
      userId={userId}
      companyId={companyId}
    />
  );
}

function MissingIdentity() {
  const signingOut = useRef(false);
  const [pending, setPending] = useState(false);
  return (
    <section aria-label="Fila de aprovação">
      <h2>Fila de aprovação</h2>
      <p role="alert">
        Não foi possível identificar a sessão e a empresa. Entre novamente para consultar a fila.
      </p>
      <button
        type="button"
        aria-disabled={pending}
        className="rounded-md border border-border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => {
          if (signingOut.current) return;
          signingOut.current = true;
          setPending(true);
          void logoutLegacySession().finally(() =>
            window.location.assign("/auth/login?saida=local"),
          );
        }}
      >
        {pending ? "Encerrando sessão local…" : "Encerrar sessão local e entrar novamente"}
      </button>
    </section>
  );
}

function ApprovalQueueContent({ userId, companyId }: Props) {
  const online = useOnlineStatus();
  const heading = useRef<HTMLHeadingElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!online || !navigator.onLine) {
      setState({ kind: "offline" });
      return;
    }
    const controller = new AbortController();
    setState({ kind: "loading" });
    void apiRequest("/api/v1/aprovacoes/fila", {
      method: "GET",
      sensitive: true,
      expectedUserId: userId,
      schema: approvalQueueForCompanySchema(companyId),
      signal: controller.signal,
    }).then(
      (response) => {
        if (!controller.signal.aborted) {
          setState({ kind: "ready", items: response.items });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setState({ kind: errorKind(error) });
      },
    );
    return () => controller.abort();
  }, [online, attempt, companyId, userId]);

  const visible = online ? state : { kind: "offline" as const };
  return (
    <section aria-label="Fila de aprovação" className="min-w-0 break-words">
      <h2 ref={heading} tabIndex={-1}>
        Fila de aprovação
      </h2>
      <p
        role="status"
        aria-live="polite"
        className={
          visible.kind === "loading" || (visible.kind === "ready" && !visible.items.length)
            ? undefined
            : "sr-only"
        }
      >
        {visible.kind === "loading"
          ? "Carregando fila de aprovação…"
          : visible.kind === "ready" && !visible.items.length
            ? "Nenhuma minuta aguardando aprovação."
            : ""}
      </p>
      {visible.kind === "ready" &&
        (visible.items.length === 0 ? null : (
          <ul aria-label="Minutas aguardando aprovação" className="mt-4 grid gap-3">
            {visible.items.map((item) => (
              <li
                key={item.minuta_id}
                className="min-w-0 rounded-lg border border-border bg-card p-4 text-card-foreground"
              >
                <h3>{item.titulo?.trim() || item.minuta_id}</h3>
                {item.titulo?.trim() && <p>Identificador da minuta · {item.minuta_id}</p>}
                <dl className="mt-3 grid gap-1 text-sm">
                  <dt>Versão exata</dt>
                  <dd>{item.versao_exata}</dd>
                  <dt>Hash canônico</dt>
                  <dd className="break-all font-mono">{item.hash_canonico}</dd>
                </dl>
                <QueueVersion item={item} userId={userId} />
                {item.vinculos_citacao?.length ? (
                  <ul aria-label="Citações vinculadas">
                    {item.vinculos_citacao.map((citation, index) => (
                      <li key={index}>
                        {citation.citacao}
                        {citation.fonte && <> · Fonte: {citation.fonte}</>}
                        {citation.pagina != null && <> · Página: {citation.pagina}</>}
                        {citation.versao_fonte && <> · Versão da fonte: {citation.versao_fonte}</>}
                        {citation.estado && <> · Estado: {citation.estado}</>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Nenhuma citação informada.</p>
                )}
              </li>
            ))}
          </ul>
        ))}
      {visible.kind !== "loading" && visible.kind !== "ready" && (
        <>
          <p role="alert">{messages[visible.kind]}</p>
          {visible.kind === "unauthorized" && (
            <button
              type="button"
              aria-disabled={signingOut}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={() => {
                if (signingOut) return;
                setSigningOut(true);
                void logoutLegacySession().finally(() =>
                  window.location.assign("/auth/login?saida=local"),
                );
              }}
            >
              {signingOut ? "Encerrando sessão local…" : "Encerrar sessão local e entrar novamente"}
            </button>
          )}
          {online && visible.kind !== "unauthorized" && visible.kind !== "forbidden" && (
            <button
              type="button"
              className="rounded-md border border-border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={() => {
                heading.current?.focus();
                setAttempt((value) => value + 1);
              }}
            >
              Tentar novamente
            </button>
          )}
        </>
      )}
    </section>
  );
}
