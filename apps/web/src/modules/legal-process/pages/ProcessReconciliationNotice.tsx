import { useEffect, useRef, useState } from "react";
import { useProcessIdentity, useProcessReconciliation } from "../hooks/use-process";
import { PROCESS_CONTRACT_HOMOLOGADO } from "../services/process-service";
import { isUncertainProcessMutation, processQueryMessage } from "./process-presentation";

export function ProcessReconciliationNotice({ onAcknowledged }: { onAcknowledged?: () => void }) {
  const { userId, companyId, ready } = useProcessIdentity();
  if (!PROCESS_CONTRACT_HOMOLOGADO || !ready || !userId || !companyId) return null;
  return (
    <ScopedReconciliation
      key={JSON.stringify([userId, companyId])}
      onAcknowledged={onAcknowledged}
    />
  );
}

function ScopedReconciliation({ onAcknowledged }: { onAcknowledged?: () => void }) {
  const query = useProcessReconciliation();
  const [result, setResult] = useState<Awaited<ReturnType<typeof query.refetch>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  const verifyButton = useRef<HTMLButtonElement>(null);
  const focusAfterAck = useRef(false);
  const pending = useRef(false);
  const acknowledging = useRef(false);
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState<Set<string>>(() => new Set());
  const [ackFailure, setAckFailure] = useState<string | null>(null);
  const [ackNotice, setAckNotice] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  useEffect(() => {
    if (!focusAfterAck.current || acknowledgingId !== null) return;
    focusAfterAck.current = false;
    const next = section.current?.querySelector<HTMLButtonElement>(
      "[data-receipt-action]:not(:disabled)",
    );
    (next ?? verifyButton.current)?.focus();
  }, [acknowledged, acknowledgingId]);
  if (!PROCESS_CONTRACT_HOMOLOGADO) return null;
  async function verify() {
    if (pending.current || acknowledging.current) return;
    pending.current = true;
    setBusy(true);
    setResult(null);
    setFailure(null);
    setAckFailure(null);
    setAckNotice(null);
    setNeedsVerification(false);
    setAcknowledged(new Set());
    try {
      setResult(await query.refetch({ cancelRefetch: false }));
    } catch (error) {
      setFailure(processQueryMessage(error, "o resultado da operação"));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function acknowledge(operationId: string) {
    if (pending.current || acknowledging.current) return;
    acknowledging.current = true;
    setAcknowledgingId(operationId);
    setAckFailure(null);
    setAckNotice(null);
    try {
      await query.acknowledge(operationId);
      if (
        result?.data?.every(
          (item) => item.operacao_id === operationId || acknowledged.has(item.operacao_id),
        )
      ) {
        onAcknowledged?.();
      }
      const active = document.activeElement;
      focusAfterAck.current =
        active === document.body ||
        (active instanceof HTMLButtonElement && active.dataset.receiptAction === operationId);
      setAcknowledged((previous) => new Set(previous).add(operationId));
      setAckNotice("Recibo reconhecido.");
    } catch (error) {
      if (isUncertainProcessMutation(error)) setNeedsVerification(true);
      setAckFailure(
        isUncertainProcessMutation(error)
          ? "Não foi possível confirmar o reconhecimento. Verifique o resultado novamente."
          : processQueryMessage(error, "o reconhecimento do recibo"),
      );
    } finally {
      acknowledging.current = false;
      setAcknowledgingId(null);
    }
  }
  return (
    <section
      ref={section}
      className="space-y-2 rounded-md border p-4"
      aria-label="Verificação de operações"
    >
      <h2 className="font-semibold">Verificação de operações</h2>
      <p className="text-sm text-muted-foreground">
        Consulte o resultado das operações da sessão e empresa atuais.
      </p>
      <button
        ref={verifyButton}
        type="button"
        disabled={busy || acknowledgingId !== null}
        onClick={() => void verify()}
        className="min-h-10 rounded-md border px-3"
      >
        {busy ? "Verificando…" : "Verificar resultado"}
      </button>
      {failure && <p role="alert">{failure}</p>}
      {ackFailure && <p role="alert">{ackFailure}</p>}
      {ackNotice && <p role="status">{ackNotice}</p>}
      {result?.isError ? (
        <p role="alert">{processQueryMessage(result.error, "o resultado da operação")}</p>
      ) : result?.isSuccess && result.data ? (
        <div className="text-sm">
          {result.data.length === 0 ? (
            <p role="status">
              Nenhum resultado verificável foi retornado. Isso não confirma o sucesso de uma
              alteração.
            </p>
          ) : result.data.every(
              (operation) =>
                acknowledged.has(operation.operacao_id) && operation.estado !== "PENDENTE",
            ) ? (
            <p role="status">Todos os recibos apresentados foram reconhecidos.</p>
          ) : (
            result.data
              .filter(
                (operation) =>
                  operation.estado === "PENDENTE" || !acknowledged.has(operation.operacao_id),
              )
              .map((operation) => (
                <div key={operation.operacao_id} className="space-y-1">
                  <p>
                    {operation.operacao_id} —{" "}
                    {operation.estado === "PENDENTE"
                      ? "Pendente"
                      : operation.estado === "CONCLUIDO"
                        ? "Concluído pelo servidor"
                        : "Rejeitado pelo servidor"}
                  </p>
                  {operation.estado !== "PENDENTE" && (
                    <button
                      type="button"
                      data-receipt-action={operation.operacao_id}
                      aria-label={`Reconhecer recibo ${operation.operacao_id}`}
                      disabled={busy || acknowledgingId !== null || needsVerification}
                      onClick={() => void acknowledge(operation.operacao_id)}
                      className="min-h-10 rounded-md border px-3"
                    >
                      {acknowledgingId === operation.operacao_id
                        ? "Reconhecendo…"
                        : "Reconhecer recibo"}
                    </button>
                  )}
                </div>
              ))
          )}
        </div>
      ) : null}
    </section>
  );
}
