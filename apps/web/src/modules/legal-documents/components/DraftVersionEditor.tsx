import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DraftReferencePathSchema } from "../contracts/draft";

type Reference = {
  id: string;
  label: string;
  source: string;
  page: number;
  version?: string;
  state: string;
  pagina_url?: string;
};

type Props = {
  version: number;
  content: string;
  references: Reference[];
  canEdit: boolean;
  onSave: (content: string, baseVersion: number) => Promise<void>;
  /** Libera a operação pendente no consumidor após confirmação explícita do usuário. */
  onAbandonPending?: () => boolean;
  onDirtyChange?: (dirty: boolean) => void;
  managedOperation?: boolean;
};

export class DraftValidationError extends Error {}

// O consumidor deve remontar o editor ao trocar a minuta ou a versão confirmada.
export function DraftVersionEditor({
  version,
  content,
  references,
  canEdit,
  onSave,
  onAbandonPending,
  onDirtyChange,
  managedOperation = false,
}: Props) {
  const [value, setValue] = useState(content);
  const [saving, setSaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const contentId = useId();
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);
  const dirty = value !== content;

  async function save() {
    if (!canEdit || !dirty || !value.trim() || confirmed || inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setMessage("");
    try {
      await onSave(value, version);
      setConfirmed(true);
      onDirtyChange?.(false);
      setMessage("Solicitação de nova versão confirmada pelo serviço.");
    } catch (error) {
      if (error instanceof DraftValidationError) {
        setMessage(error.message);
        return;
      }
      if (managedOperation) {
        setMessage("Confira a pendência na área de minutas.");
        return;
      }
      setUncertain(true);
      setMessage(
        "Não foi possível confirmar a nova versão. Repita a mesma operação para consultar o resultado.",
      );
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4" aria-label="Editor de minuta">
      <h2 className="font-serif text-xl">Versão {version}</h2>
      <Label htmlFor={contentId}>Texto da minuta</Label>
      <Textarea
        id={contentId}
        value={value}
        readOnly={!canEdit || saving || confirmed || uncertain}
        onChange={(event) => {
          setValue(event.target.value);
          onDirtyChange?.(event.target.value !== content);
          setMessage("");
        }}
        rows={12}
      />
      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!dirty || !value.trim() || saving || confirmed}
            onClick={save}
          >
            {saving ? "Salvando…" : uncertain ? "Repetir mesma operação" : "Salvar nova versão"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!dirty || saving || confirmed || uncertain}
            onClick={() => {
              setValue(content);
              onDirtyChange?.(false);
              setMessage("");
            }}
          >
            Descartar alterações locais
          </Button>
          {uncertain && onAbandonPending && (
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setConfirmAbandon(true)}
            >
              Resolver operação pendente
            </Button>
          )}
        </div>
      )}
      {confirmAbandon && uncertain && (
        <div role="alert" className="space-y-2">
          <p>
            A operação anterior pode ter sido concluída. Abandoná-la pode gerar uma versão
            duplicada.
          </p>
          <Button type="button" variant="outline" onClick={() => setConfirmAbandon(false)}>
            Voltar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (onAbandonPending?.()) {
                setUncertain(false);
                setConfirmAbandon(false);
                setMessage(
                  "Operação abandonada. Confira a versão no serviço antes de salvar novamente.",
                );
              }
            }}
          >
            Confirmar abandono
          </Button>
        </div>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
      <h3 className="font-medium">Referências da versão</h3>
      {references.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma referência informada pelo serviço.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {references.map((reference) => (
            <li key={reference.id}>
              {reference.pagina_url &&
              DraftReferencePathSchema.safeParse(reference.pagina_url).success ? (
                <a
                  className="text-primary underline"
                  href={reference.pagina_url}
                  aria-label={
                    reference.label +
                    " · " +
                    reference.source +
                    " · página " +
                    reference.page +
                    (reference.version ? " · versão " + reference.version : "")
                  }
                >
                  {reference.label}
                </a>
              ) : (
                <span>{reference.label}</span>
              )}
              {" · "}
              {reference.source}, página {reference.page}
              {reference.version ? ` · versão ${reference.version}` : ""}
              {" · "}
              {reference.state}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
