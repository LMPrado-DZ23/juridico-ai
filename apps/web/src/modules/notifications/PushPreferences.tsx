import { useEffect, useRef, useState } from "react";
import {
  disablePush,
  observePushUncertainty,
  isPushUncertain,
  finishPushRemoval,
  PushRemovalPending,
  PushUncertainError,
  PushBusyError,
  enablePush,
  pushCapability,
  pushEvents,
  PushRenewalError,
  type PushEvent,
  type PushPort,
  type PushPreferences as Preferences,
} from "./push";

const labels: Record<PushEvent, string> = {
  aprovacao_pendente: "Aprovação pendente",
  aprovacao_devolvida: "Aprovação devolvida",
  prazo_proximo: "Prazo próximo",
  inventario_concluido: "Inventário ou OCR concluído",
  inventario_falhou: "Falha no inventário ou OCR",
  debate_concluido: "Debate concluído",
  debate_teto: "Debate interrompido por limite",
  convite: "Convite",
  conexao_revogada: "Conexão revogada",
};

type Props = {
  // Só é fornecido depois de obter capacidade e preferências da sessão atual.
  port?: PushPort;
  initial?: { enabled: boolean; preferences: Preferences };
};

export function PushPreferences({ port, initial }: Props) {
  const [preferences, setPreferences] = useState<Preferences>(
    initial?.preferences ??
      (Object.fromEntries(pushEvents.map((event) => [event, false])) as Record<PushEvent, boolean>),
  );
  const [enabled, setEnabled] = useState(initial?.enabled ?? false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [capability, setCapability] = useState<ReturnType<typeof pushCapability>>("unsupported");
  const controller = useRef<AbortController | null>(null);
  const pending = useRef(false);
  const [online, setOnline] = useState(
    () => typeof navigator === "undefined" || navigator.onLine !== false,
  );
  const [uncertain, setUncertain] = useState(isPushUncertain);
  useEffect(() => {
    const stop = observePushUncertainty(() => {
      setUncertain(true);
      setMessage("O resultado no servidor é desconhecido. Aguarde a reconciliação no servidor.");
    });
    if (isPushUncertain()) {
      setUncertain(true);
      setMessage("O resultado no servidor é desconhecido. Aguarde a reconciliação no servidor.");
    }
    return stop;
  }, []);
  const [removalEndpoint, setRemovalEndpoint] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine !== false);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    controller.current = new AbortController();
    setCapability(pushCapability());
    return () => controller.current?.abort();
  }, []);

  async function changeSubscription(enable: boolean) {
    const signal = controller.current?.signal;
    if (!port || !initial || !signal || signal.aborted || pending.current || uncertain || !online)
      return;
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (enable) await enablePush(port, preferences, signal);
      else await disablePush(port, signal);
      if (signal.aborted) return;
      setEnabled(enable);
      setMessage(
        enable
          ? "Preferências de notificações salvas."
          : "Notificações desativadas neste dispositivo.",
      );
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof PushRemovalPending) {
        setEnabled(false);
        setRemovalEndpoint(error.endpoint);
        setMessage("Remoção confirmada no servidor. Falta concluir a remoção neste dispositivo.");
      } else if (error instanceof PushUncertainError) {
        setUncertain(true);
        setMessage(
          "O resultado no servidor é desconhecido. Não repita a operação até que o estado seja reconciliado pelo servidor.",
        );
      } else if (error instanceof PushBusyError) {
        setMessage(
          "Outra aba está alterando as notificações ou a coordenação entre abas está indisponível.",
        );
      } else if (error instanceof PushRenewalError) {
        setEnabled(false);
        setMessage(
          "A inscrição anterior foi removida e a renovação falhou. Ative os avisos novamente.",
        );
      } else setMessage("Não foi possível concluir. Confira a permissão e a conexão do navegador.");
    } finally {
      pending.current = false;
      if (!signal.aborted) setBusy(false);
    }
  }

  async function completeRemoval() {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || !removalEndpoint || pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await finishPushRemoval(removalEndpoint, signal);
      if (!signal.aborted) {
        setRemovalEndpoint(null);
        setMessage("Notificações desativadas neste dispositivo.");
      }
    } catch {
      if (!signal.aborted)
        setMessage(
          "Não foi possível concluir a remoção local. Verifique a inscrição neste dispositivo.",
        );
    } finally {
      pending.current = false;
      if (!signal.aborted) setBusy(false);
    }
  }
  const available = Boolean(
    port && initial && capability === "supported" && online && !uncertain && !removalEndpoint,
  );
  return (
    <section
      aria-labelledby="push-title"
      className="space-y-4 rounded-md border border-border bg-card p-5"
    >
      <h2 id="push-title" className="text-lg font-semibold">
        Notificações neste dispositivo
      </h2>
      <p className="text-sm text-muted-foreground">
        Os avisos exibem apenas “Há uma atualização no DZ23”. Entre na sua conta para consultar os
        detalhes.
      </p>
      {enabled && (
        <p className="text-sm text-muted-foreground">
          Se a inscrição precisar ser renovada e houver falha, será necessário ativar os avisos
          novamente.
        </p>
      )}
      {capability === "install_required" && (
        <p role="status" className="text-sm">
          No iPhone, instale o aplicativo na tela inicial para receber avisos. Requer iOS 16.4 ou
          superior.
        </p>
      )}
      {!port || !initial ? (
        <p role="status" className="text-sm text-muted-foreground">
          A configuração de avisos push aguarda a conexão segura com o servidor.
        </p>
      ) : capability === "unsupported" ? (
        <p role="status" className="text-sm">
          Este navegador ou ambiente não oferece suporte a avisos push.
        </p>
      ) : null}
      {!online && <p role="status">Sem conexão. Alterações no servidor estão bloqueadas.</p>}
      {removalEndpoint && (
        <button type="button" disabled={busy} onClick={() => void completeRemoval()}>
          Concluir remoção local
        </button>
      )}{" "}
      <fieldset disabled={!available || busy} className="space-y-2">
        <legend className="text-sm font-medium">Tipos de aviso</legend>
        {pushEvents.map((event) => (
          <label key={event} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={preferences[event]}
              onChange={(e) => setPreferences((p) => ({ ...p, [event]: e.target.checked }))}
            />
            {labels[event]}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!available || busy}
          onClick={() => void changeSubscription(true)}
          className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {enabled ? "Salvar preferências" : "Ativar notificações"}
        </button>
        {enabled && (
          <button
            type="button"
            disabled={!available || busy}
            onClick={() => void changeSubscription(false)}
            className="min-h-11 rounded-md border px-4 text-sm disabled:opacity-50"
          >
            Desativar notificações
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" className="text-sm">
        {message}
      </p>
    </section>
  );
}
