import { useEffect, useRef, useState } from "react";
import {
  approvalQueueForCompanySchema,
  ApprovalOpaqueIdSchema,
  ApprovalCanonicalPayloadV1Schema,
  verifyApprovalV1,
  type ApprovalQueueReadItem,
  type ApprovalCanonicalPayloadV1,
} from "@dz23/contracts";
import { z } from "zod";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import { logoutLegacySession } from "@/services/auth/legacy-logout";

// A versão legada com apenas content não comprova o hash aprovado.
const canonicalVersionSchema = z
  .object({ canonical_payload: ApprovalCanonicalPayloadV1Schema })
  .strict();
const versionListSchema = z.union([
  z.array(canonicalVersionSchema).max(100),
  z.object({ items: z.array(canonicalVersionSchema).max(100) }).strict(),
  // O envelope paginado exige identidade e cursor. Cada item ainda exige o payload canônico.
  z
    .object({
      company_id: ApprovalOpaqueIdSchema,
      draft_id: ApprovalOpaqueIdSchema,
      current_version: z.number().int().nonnegative(),
      items: z.array(canonicalVersionSchema).max(100),
      next_cursor: z.string().min(1).max(256).nullable(),
    })
    .strict(),
]);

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
function QueueVersion({
  item,
  userId,
  companyId,
}: {
  item: ApprovalQueueReadItem;
  userId: string;
  companyId: string;
}) {
  const online = useOnlineStatus();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "ready"; payload: ApprovalCanonicalPayloadV1 }
    | { kind: "error" | "unauthorized" | "forbidden" }
  >({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!online) {
      setState({ kind: "loading" });
      return;
    }
    if (!open || !online || !navigator.onLine) return;
    const controller = new AbortController();
    setState({ kind: "loading" });
    const schema = versionListSchema.refine((response) => {
      const versions = Array.isArray(response) ? response : response.items;
      return (
        (!("company_id" in response) ||
          (response.company_id === companyId && response.draft_id === item.minuta_id)) &&
        versions.every(
          ({ canonical_payload: p }) =>
            p.company_id === companyId && p.minuta_id === item.minuta_id,
        ) &&
        versions.filter(({ canonical_payload: p }) => p.versao === item.versao_exata).length <= 1
      );
    });
    async function loadVersion() {
      let cursor: string | undefined;
      const seen = new Set<string>();
      const versionsSeen = new Set<number>();
      let selected: ApprovalCanonicalPayloadV1 | undefined;
      let currentVersion: number | undefined;
      for (let page = 0; page < 100 && !controller.signal.aborted; page++) {
        const suffix = cursor ? "?" + new URLSearchParams({ cursor }).toString() : "";
        const response = await apiRequest(
          `/api/v1/minutas/${encodeURIComponent(item.minuta_id)}/versoes${suffix}`,
          {
            method: "GET",
            sensitive: true,
            expectedUserId: userId,
            headers: tenantPrecondition(companyId),
            schema,
            signal: controller.signal,
          },
        );
        if (controller.signal.aborted) return;
        if (!Array.isArray(response) && "current_version" in response) {
          if (currentVersion !== undefined && currentVersion !== response.current_version)
            throw new Error("O historico mudou durante a consulta.");
          currentVersion = response.current_version;
        } else if (cursor) {
          throw new Error("Formato de paginacao inconsistente.");
        }
        const versions = Array.isArray(response) ? response : response.items;
        for (const { canonical_payload: payload } of versions) {
          if (
            versionsSeen.has(payload.versao) ||
            (currentVersion !== undefined && payload.versao > currentVersion)
          )
            throw new Error("Versao duplicada ou invalida.");
          versionsSeen.add(payload.versao);
          if (payload.versao === item.versao_exata) selected = payload;
        }
        const next =
          !Array.isArray(response) && "next_cursor" in response ? response.next_cursor : null;
        if (!next) {
          if (!selected) throw new Error("Versao ausente.");
          const payload = await verifyApprovalV1(selected, {
            companyId,
            minutaId: item.minuta_id,
            versao: item.versao_exata,
            hash: item.hash_canonico,
          });
          if (!controller.signal.aborted) setState({ kind: "ready", payload });
          return;
        }
        if (seen.has(next)) throw new Error("Cursor repetido.");
        seen.add(next);
        cursor = next;
      }
      throw new Error("Limite de paginacao atingido ou consulta cancelada.");
    }
    void loadVersion().catch((error: unknown) => {
      if (!controller.signal.aborted) {
        const kind = errorKind(error);
        setState({ kind: kind === "unauthorized" || kind === "forbidden" ? kind : "error" });
      }
    });
    return () => controller.abort();
  }, [
    open,
    online,
    attempt,
    item.minuta_id,
    item.versao_exata,
    item.hash_canonico,
    userId,
    companyId,
  ]);

  return (
    <div className="mt-3 space-y-2">
      <button
        type="button"
        aria-expanded={open}
        className="rounded-md border border-border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => {
          setState({ kind: "loading" });
          setOpen((value) => !value);
        }}
      >
        {open ? "Fechar versão" : "Abrir versão exata"}
      </button>
      {open && (
        <div>
          {!online && <p role="status">Sem conexão para consultar a versão.</p>}
          {online && state.kind === "loading" && <p role="status">Carregando versão…</p>}
          {online && state.kind === "ready" && (
            <>
              <pre className="whitespace-pre-wrap break-words font-sans">{state.payload.texto}</pre>
              <ul aria-label="Citações verificadas">
                {state.payload.vinculos_citacao.map((c, index) => (
                  <li key={index}>
                    {c.citacao} · Fonte: {c.fonte} · Página: {c.pagina} · Versão da fonte:{" "}
                    {c.versao_fonte} · Estado: {c.estado}
                  </li>
                ))}
              </ul>
              <dl className="grid gap-1 text-sm">
                <dt>OAB</dt>
                <dd>{state.payload.decisao_humana.advogado_oab}</dd>
                <dt>Teses descartadas</dt>
                <dd>{state.payload.decisao_humana.teses_descartadas.join(", ") || "Nenhuma"}</dd>
                <dt>Instrução</dt>
                <dd>{state.payload.decisao_humana.instrucao}</dd>
                <dt>Alçada em centavos</dt>
                <dd>{state.payload.decisao_humana.alcada_max_centavos}</dd>
                <dt>Política</dt>
                <dd>{state.payload.decisao_humana.politica_alcada_versao}</dd>
                <dt>Evento MFA</dt>
                <dd>{state.payload.decisao_humana.evento_mfa_id}</dd>
                <dt>Data da decisão</dt>
                <dd>{state.payload.decisao_humana.timestamp}</dd>
              </dl>
            </>
          )}
          {online && (state.kind === "unauthorized" || state.kind === "forbidden") && (
            <p role="alert">{messages[state.kind]}</p>
          )}
          {online && state.kind === "unauthorized" && <SessionExitButton />}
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
  if (
    !ApprovalOpaqueIdSchema.safeParse(userId).success ||
    !ApprovalOpaqueIdSchema.safeParse(companyId).success
  ) {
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
  return (
    <section aria-label="Fila de aprovação">
      <h2>Fila de aprovação</h2>
      <p role="alert">
        Não foi possível identificar a sessão e a empresa. Entre novamente para consultar a fila.
      </p>
      <SessionExitButton />
    </section>
  );
}

function SessionExitButton() {
  const signingOut = useRef(false);
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      aria-disabled={pending}
      className="rounded-md border border-border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      onClick={() => {
        if (signingOut.current) return;
        signingOut.current = true;
        setPending(true);
        void logoutLegacySession()
          .catch(() => false)
          .then(() => window.location.assign("/auth/login?saida=local"));
      }}
    >
      {pending ? "Encerrando sessão local…" : "Encerrar sessão local e entrar novamente"}
    </button>
  );
}

function ApprovalQueueContent({ userId, companyId }: Props) {
  const online = useOnlineStatus();
  const heading = useRef<HTMLHeadingElement>(null);
  const [attempt, setAttempt] = useState(0);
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
      headers: tenantPrecondition(companyId),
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
                <QueueVersion
                  key={JSON.stringify([item.minuta_id, item.versao_exata, item.hash_canonico])}
                  item={item}
                  userId={userId}
                  companyId={companyId}
                />
              </li>
            ))}
          </ul>
        ))}
      {visible.kind !== "loading" && visible.kind !== "ready" && (
        <>
          <p role="alert">{messages[visible.kind]}</p>
          <p className="text-sm text-muted-foreground">
            Nenhuma minuta final, aprovação ou exportação pode ser liberada pela interface.
          </p>
          {visible.kind === "unauthorized" && <SessionExitButton />}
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
