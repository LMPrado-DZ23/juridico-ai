import { ProfileEditError } from "./service";
import { useEffect, useRef, useState } from "react";

export type ProfileUpdate = { fullName: string };
export interface ProfileEditorPort {
  // O servidor identifica a conta pela sessão e devolve o valor confirmado.
  update(input: ProfileUpdate, signal: AbortSignal): Promise<ProfileUpdate>;
}

export function ProfileEditor({
  fullName,
  email,
  port,
}: {
  fullName?: string | null;
  email?: string | null;
  port?: ProfileEditorPort;
}) {
  const [name, setName] = useState(fullName ?? "");
  const [saved, setSaved] = useState(fullName ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const pending = useRef(false);
  useEffect(() => () => controller.current?.abort(), []);
  const enabled = Boolean(port);
  useEffect(() => {
    if (!enabled) {
      controller.current?.abort();
      pending.current = false;
      setBusy(false);
    }
  }, [enabled]);
  const valid = name.trim().length >= 2 && name.trim().length <= 120;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!port || !valid || pending.current) return;
    pending.current = true;
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setMessage("");
    try {
      const result = await port.update({ fullName: name.trim() }, request.signal);
      if (request.signal.aborted) return;
      setName(result.fullName);
      setSaved(result.fullName);
      setMessage("Perfil atualizado.");
    } catch (error) {
      if (!request.signal.aborted) {
        const kind = error instanceof ProfileEditError ? error.kind : "failure";
        const messages = {
          blocked: "A edição ainda não está disponível.",
          session: "Sua sessão ou empresa mudou. Entre novamente para continuar.",
          permission: "Você não tem permissão para alterar o perfil.",
          validation: "Confira o nome informado.",
          offline: "Sem conexão. Confira sua conexão antes de tentar novamente.",
          failure:
            "Não foi possível confirmar a alteração. Confira seu perfil antes de tentar novamente.",
        };
        setMessage(messages[kind]);
      }
    } finally {
      if (controller.current === request) {
        pending.current = false;
        if (!request.signal.aborted) setBusy(false);
      }
    }
  }

  return (
    <form
      onSubmit={(event) => void save(event)}
      className="space-y-4 rounded-md border border-border bg-card p-5"
    >
      <h2 className="text-lg font-semibold">Dados da conta</h2>
      <label className="grid gap-2 text-sm font-medium">
        Nome
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={120}
          disabled={busy}
          autoComplete="name"
          aria-invalid={!valid}
          aria-describedby={!valid ? "perfil-nome-erro" : undefined}
          className="min-h-11 rounded-md border border-border bg-background px-3"
        />
      </label>
      {!valid && (
        <p id="perfil-nome-erro" className="text-sm">
          Informe um nome com 2 a 120 caracteres.
        </p>
      )}
      <label className="grid gap-2 text-sm font-medium">
        E-mail da conta
        <input
          value={email ?? ""}
          readOnly
          type="email"
          autoComplete="email"
          className="min-h-11 rounded-md border border-border bg-muted px-3"
        />
      </label>
      {!port && (
        <p role="status" className="text-sm text-muted-foreground">
          A alteração aguarda a conexão segura com o servidor.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!port || !valid || busy || name.trim() === saved}
          className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {busy ? "Salvando…" : "Salvar alterações"}
        </button>
        <button
          type="button"
          disabled={busy || name === saved}
          onClick={() => {
            setName(saved);
            setMessage("");
          }}
          className="min-h-11 rounded-md border px-4 text-sm disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
      <p role="status" aria-live="polite" className="text-sm">
        {message}
      </p>
    </form>
  );
}
