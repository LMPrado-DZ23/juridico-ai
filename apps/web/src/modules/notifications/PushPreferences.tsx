import { useEffect, useRef, useState } from "react";
import {
  disablePush,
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
  useEffect(() => {
    controller.current = new AbortController();
    setCapability(pushCapability());
    return () => controller.current?.abort();
  }, []);

  async function changeSubscription(enable: boolean) {
    const signal = controller.current?.signal;
    if (!port || !initial || !signal || signal.aborted || pending.current) return;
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
      if (!signal.aborted && error instanceof PushRenewalError) {
        setEnabled(false);
        setMessage(
          "A inscrição anterior foi removida e a renovação falhou. Ative os avisos novamente.",
        );
      } else if (!signal.aborted)
        setMessage(
          "Não foi possível concluir. Confira a permissão do navegador e tente novamente.",
        );
    } finally {
      pending.current = false;
      if (!signal.aborted) setBusy(false);
    }
  }

  const available = Boolean(port && initial && capability === "supported");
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
