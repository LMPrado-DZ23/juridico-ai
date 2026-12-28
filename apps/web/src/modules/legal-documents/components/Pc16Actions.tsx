import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { canExportDraft, type DraftApiItem } from "../contracts/draft";

export function Pc16Citations({ draft }: { draft: DraftApiItem }) {
  const searchId = useId();
  const [search, setSearch] = useState("");
  const references = draft.citation_references ?? [];
  const filtered = references.filter((item) =>
    [item.label, item.source, item.state].some((value) =>
      value.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")),
    ),
  );
  return (
    <section className="space-y-3" aria-label="Citações da versão">
      <h3 className="font-semibold">Citações e fontes</h3>
      <Label htmlFor={searchId}>Buscar nas citações</Label>
      <input
        id={searchId}
        className="block w-full rounded-md border bg-background p-2"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {filtered.length ? (
        <ul className="space-y-2">
          {filtered.map((item) => (
            <li key={item.id} className="rounded-md border p-3 text-sm">
              <strong>{item.label}</strong>
              <p>
                {item.source} · página {item.page}
                {item.version ? ` · versão ${item.version}` : ""}
              </p>
              <p>Estado informado pelo serviço · {item.state}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status">
          {references.length
            ? "Nenhuma citação corresponde à busca."
            : "Nenhuma fonte informada pelo serviço."}
        </p>
      )}
    </section>
  );
}

export function Pc16Actions({
  draft,
  canApprove,
  canExport,
  online,
  onApprove,
  onExport,
}: {
  draft: DraftApiItem;
  canApprove: boolean;
  canExport: boolean;
  online: boolean;
  onApprove: (
    input: { versao_exata: number; hash_canonico: string; instrucao: string; teses: string },
    key: string,
  ) => Promise<void>;
  onExport: (input: { versao_exata: number; hash_canonico: string }, key: string) => Promise<void>;
}) {
  const fieldId = useId();
  const [instruction, setInstruction] = useState("");
  const [theses, setTheses] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [done, setDone] = useState<"approve" | "export" | null>(null);
  const pending = useRef<{
    action: "approve" | "export";
    key: string;
    run: () => Promise<void>;
  } | null>(null);
  const sending = useRef(false);
  const version = draft.version;
  const hash = typeof draft.hash_canonico === "string" ? draft.hash_canonico : "";
  const bound = version !== undefined && !!hash && !!draft.citation_references?.length;
  const citationsValid =
    !!draft.citation_references?.length &&
    draft.citation_references.every(
      (item) => item.state === "CONFIRMADA" || item.state === "SUBSTITUÍVEL",
    );
  const approveAllowed =
    online && canApprove && bound && citationsValid && draft.status === "em_revisao";
  const exportAllowed =
    online &&
    canExport &&
    bound &&
    citationsValid &&
    canExportDraft({
      status: draft.status,
      citationStates: draft.citation_references?.map((item) => item.state),
      exportable: draft.exportable,
    });

  async function execute(action: "approve" | "export") {
    if (sending.current || done === action) return;
    if (pending.current) {
      if (
        pending.current.action !== action ||
        !online ||
        (action === "approve" ? !canApprove : !canExport)
      )
        return;
    } else if (
      version === undefined ||
      !hash ||
      (action === "approve"
        ? !approveAllowed || !confirm || !instruction.trim()
        : !exportAllowed || !confirm)
    )
      return;
    if (!pending.current) {
      if (version === undefined) return;
      const input = { versao_exata: version, hash_canonico: hash };
      const key = crypto.randomUUID();
      pending.current = {
        action,
        key,
        run: () =>
          action === "approve"
            ? onApprove({ ...input, instrucao: instruction.trim(), teses: theses.trim() }, key)
            : onExport(input, key),
      };
    }
    if (pending.current.action !== action) return;
    sending.current = true;
    setBusy(true);
    setMessage("");
    try {
      await pending.current.run();
      pending.current = null;
      setDone(action);
      setConfirm(false);
      setUncertain(false);
      setMessage(
        action === "approve"
          ? "Decisão confirmada pelo serviço."
          : "Exportação solicitada e manifesto confirmado pelo serviço.",
      );
    } catch {
      setUncertain(true);
      setMessage("Resultado não confirmado. Repita a mesma operação antes de realizar outra ação.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="space-y-3 rounded-md border p-4" aria-label="Decisão e exportação">
      <h3 className="font-semibold">Revisão humana</h3>
      <p className="text-sm text-muted-foreground">
        A versão, a alçada e a autenticação adicional são verificadas pelo serviço autorizado.
      </p>
      {version === undefined && (
        <p role="status">O serviço não informou a versão exata. Ações bloqueadas.</p>
      )}
      {!hash && <p role="status">O serviço não informou o hash canônico. Ações bloqueadas.</p>}
      {!draft.citation_references?.length && (
        <p role="status">
          Nenhuma fonte vinculada foi informada. Aprovação e exportação bloqueadas.
        </p>
      )}
      {!!draft.citation_references?.length && !citationsValid && (
        <div role="status">
          <p>Citações bloqueiam aprovação e exportação. Revise as fontes abaixo.</p>
          <ul className="list-disc pl-5">
            {draft.citation_references
              .filter((item) => item.state !== "CONFIRMADA" && item.state !== "SUBSTITUÍVEL")
              .map((item) => (
                <li key={item.id}>
                  {item.label} · {item.state} · {item.source}, página {item.page}
                </li>
              ))}
          </ul>
        </div>
      )}
      {draft.status === "em_revisao" && canApprove && (
        <p className="text-sm text-muted-foreground">
          Devolução humana indisponível até existir um contrato de comando verificado. A interface
          não registra devolução localmente.
        </p>
      )}
      {approveAllowed && (
        <>
          <Label htmlFor={fieldId + "-instruction"}>Instrução da decisão</Label>
          <Textarea
            id={fieldId + "-instruction"}
            value={instruction}
            disabled={busy || uncertain || done === "approve"}
            onChange={(e) => setInstruction(e.target.value)}
          />
          <Label htmlFor={fieldId + "-theses"}>Teses descartadas</Label>
          <Textarea
            id={fieldId + "-theses"}
            value={theses}
            disabled={busy || uncertain || done === "approve"}
            onChange={(e) => setTheses(e.target.value)}
          />
        </>
      )}
      {uncertain && (
        <Button
          type="button"
          disabled={
            busy || !online || (pending.current?.action === "approve" ? !canApprove : !canExport)
          }
          onClick={() => void execute(pending.current!.action)}
        >
          Repetir mesma operação
        </Button>
      )}
      {!uncertain && (approveAllowed || exportAllowed) && (
        <>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={confirm}
              disabled={busy || uncertain || done === "approve"}
              onChange={(e) => setConfirm(e.target.checked)}
            />
            <span>Revisei a versão e suas fontes e confirmo esta operação.</span>
          </label>
          <Button
            type="button"
            disabled={
              !confirm ||
              busy ||
              done === (approveAllowed ? "approve" : "export") ||
              (approveAllowed && !instruction.trim())
            }
            onClick={() => void execute(approveAllowed ? "approve" : "export")}
          >
            {busy
              ? "Enviando…"
              : uncertain
                ? "Repetir mesma operação"
                : approveAllowed
                  ? "Solicitar aprovação"
                  : "Solicitar exportação"}
          </Button>
        </>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
