import { useEffect, useId, useRef, useState } from "react";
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

type Action = "approve" | "export";
type DecisionInput = { versao_exata: number; hash_canonico: string };
type PendingOperation = {
  action: Action;
  key: string;
  binding: string;
  input: DecisionInput & { instrucao?: string; teses?: string };
  sending: boolean;
};

// Retém operações incertas durante desmontagens e trocas de minuta nesta sessão da aplicação.
// A reconciliação durável após recarga depende do contrato de idempotência do servidor.
const pendingOperations = new Map<string, PendingOperation>();
const storagePrefix = "pc16-pending:";

// Após recarga, conserva a chave sem persistir o texto jurídico no navegador.
// Sem o corpo original em memória, exige reconciliação pelo serviço.
function readPending(scope: string): PendingOperation | undefined {
  const current = pendingOperations.get(scope);
  if (current) return current;
  try {
    const raw = sessionStorage.getItem(storagePrefix + scope);
    if (!raw) return undefined;
    const marker = JSON.parse(raw) as { action: Action; key: string };
    if ((marker.action !== "approve" && marker.action !== "export") || !marker.key)
      return undefined;
    const restored: PendingOperation = {
      ...marker,
      binding: "",
      sending: false,
      input: { versao_exata: 0, hash_canonico: "" },
    };
    pendingOperations.set(scope, restored);
    return restored;
  } catch {
    return undefined;
  }
}

function persistPending(scope: string, operation: PendingOperation | null) {
  try {
    if (operation) {
      sessionStorage.setItem(
        storagePrefix + scope,
        JSON.stringify({
          action: operation.action,
          key: operation.key,
        }),
      );
    } else {
      sessionStorage.removeItem(storagePrefix + scope);
    }
  } catch {
    // A operação permanece protegida em memória se o armazenamento estiver indisponível.
  }
}

export function Pc16Actions({
  draft,
  identity,
  canApprove,
  canExport,
  online,
  inventoryComplete = false,
  inventoryCounts,
  onApprove,
  onExport,
}: {
  draft: DraftApiItem;
  identity: string | null;
  canApprove: boolean;
  canExport: boolean;
  online: boolean;
  inventoryComplete?: boolean;
  inventoryCounts?: {
    arquivos_total: number;
    arquivos_contabilizados: number;
    paginas_total: number;
    paginas_contabilizadas: number;
  };
  onApprove: (
    input: DecisionInput & { instrucao: string; teses: string },
    key: string,
  ) => Promise<void>;
  onExport: (input: DecisionInput, key: string) => Promise<void>;
}) {
  const fieldId = useId();
  const [instruction, setInstruction] = useState("");
  const [theses, setTheses] = useState("");
  const [confirmedBinding, setConfirmedBinding] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [, refresh] = useState(0);
  const [doneBinding, setDoneBinding] = useState<string | null>(null);
  const sending = useRef(false);
  const version = draft.version;
  const hash = typeof draft.hash_canonico === "string" ? draft.hash_canonico : "";
  const scope = identity ? JSON.stringify([identity, draft.id]) : null;
  const binding = JSON.stringify([
    scope,
    version,
    hash,
    draft.status,
    draft.exportable,
    draft.process?.id,
    draft.citation_references ?? [],
    inventoryCounts,
  ]);
  useEffect(() => {
    setConfirmedBinding(null);
  }, [binding, online, inventoryComplete, canApprove, canExport]);
  const pending = scope ? readPending(scope) : undefined;
  const bound = !!scope && version !== undefined && !!hash && !!draft.citation_references?.length;
  const citationsValid =
    !!draft.citation_references?.length &&
    draft.citation_references.every(
      (item) => item.state === "CONFIRMADA" || item.state === "SUBSTITUÍVEL",
    );
  const approveAllowed =
    online &&
    inventoryComplete &&
    canApprove &&
    bound &&
    citationsValid &&
    draft.status === "em_revisao";
  const exportAllowed =
    online &&
    inventoryComplete &&
    canExport &&
    bound &&
    citationsValid &&
    canExportDraft({
      status: draft.status,
      citationStates: draft.citation_references?.map((item) => item.state),
      exportable: draft.exportable,
    });
  const retryAllowed =
    !!pending &&
    pending.binding === binding &&
    (pending.action === "approve" ? approveAllowed : exportAllowed);

  async function execute(action: Action) {
    if (!scope || sending.current || doneBinding === binding) return;
    let operation = readPending(scope);
    if (operation) {
      if (
        operation.sending ||
        operation.action !== action ||
        operation.binding !== binding ||
        !(action === "approve" ? approveAllowed : exportAllowed)
      )
        return;
    } else {
      if (
        confirmedBinding !== binding ||
        version === undefined ||
        !hash ||
        (action === "approve" ? !approveAllowed || !instruction.trim() : !exportAllowed)
      )
        return;
      operation = {
        action,
        key: crypto.randomUUID(),
        binding,
        sending: false,
        input: {
          versao_exata: version,
          hash_canonico: hash,
          ...(action === "approve" ? { instrucao: instruction.trim(), teses: theses.trim() } : {}),
        },
      };
      pendingOperations.set(scope, operation);
      persistPending(scope, operation);
    }
    operation.sending = true;
    sending.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (action === "approve") {
        await onApprove(
          {
            versao_exata: operation.input.versao_exata,
            hash_canonico: operation.input.hash_canonico,
            instrucao: operation.input.instrucao!,
            teses: operation.input.teses!,
          },
          operation.key,
        );
      } else {
        await onExport(
          {
            versao_exata: operation.input.versao_exata,
            hash_canonico: operation.input.hash_canonico,
          },
          operation.key,
        );
      }
      pendingOperations.delete(scope);
      persistPending(scope, null);
      setDoneBinding(binding);
      setConfirmedBinding(null);
      setMessage(
        action === "approve"
          ? "Decisão confirmada pelo serviço."
          : "Exportação solicitada e manifesto confirmado pelo serviço.",
      );
    } catch {
      setMessage("Resultado não confirmado. A operação e sua chave foram preservadas.");
    } finally {
      operation.sending = false;
      sending.current = false;
      setBusy(false);
      refresh((value) => value + 1);
    }
  }
  return (
    <section className="space-y-3 rounded-md border p-4" aria-label="Decisão e exportação">
      <h3 className="font-semibold">Revisão humana</h3>
      <p className="text-sm text-muted-foreground">
        A versão, a alçada e a autenticação adicional são verificadas pelo serviço autorizado.
      </p>
      <p role="status" className="text-sm text-muted-foreground">
        {inventoryComplete
          ? "Inventário completo verificado para este caso."
          : "Completude dos autos não verificada. Aprovação e exportação bloqueadas."}
      </p>
      {inventoryCounts && (
        <dl className="text-sm">
          <div>
            <dt className="inline">Arquivos contabilizados · </dt>
            <dd className="inline">
              {inventoryCounts.arquivos_contabilizados} de {inventoryCounts.arquivos_total}
            </dd>
          </div>
          <div>
            <dt className="inline">Páginas contabilizadas · </dt>
            <dd className="inline">
              {inventoryCounts.paginas_contabilizadas} de {inventoryCounts.paginas_total}
            </dd>
          </div>
        </dl>
      )}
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
            disabled={busy || !!pending || doneBinding === binding}
            onChange={(e) => setInstruction(e.target.value)}
          />
          <Label htmlFor={fieldId + "-theses"}>Teses descartadas</Label>
          <Textarea
            id={fieldId + "-theses"}
            value={theses}
            disabled={busy || !!pending || doneBinding === binding}
            onChange={(e) => setTheses(e.target.value)}
          />
        </>
      )}
      {pending && !busy && (
        <div role="status" className="space-y-2">
          <p>
            {retryAllowed
              ? "Resultado pendente. Repita somente a mesma operação para reconciliar."
              : "Operação pendente de reconciliação. O contexto mudou ou o acesso está indisponível. Não será iniciado outro envio."}
          </p>
          {!retryAllowed && (
            <p>
              Referência da operação · {pending.key}. Solicite a verificação ao suporte antes de
              tentar uma nova decisão.{" "}
              <a
                className="text-primary underline"
                href={`mailto:suporte@dz23juridico.com.br?subject=${encodeURIComponent("DZ23 Jurídico.IA — verificar operação pendente")}&body=${encodeURIComponent(`Referência: ${pending.key}`)}`}
              >
                Contatar suporte
              </a>
            </p>
          )}
          <Button
            type="button"
            disabled={!retryAllowed || pending.sending}
            onClick={() => void execute(pending.action)}
          >
            Repetir mesma operação
          </Button>
        </div>
      )}
      {!pending && (approveAllowed || exportAllowed) && (
        <>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={confirmedBinding === binding}
              disabled={busy || doneBinding === binding}
              onChange={(e) => setConfirmedBinding(e.target.checked ? binding : null)}
            />
            <span>Revisei a versão e suas fontes e confirmo esta operação.</span>
          </label>
          <Button
            type="button"
            disabled={
              confirmedBinding !== binding ||
              busy ||
              doneBinding === binding ||
              (approveAllowed && !instruction.trim())
            }
            onClick={() => void execute(approveAllowed ? "approve" : "export")}
          >
            {busy ? "Enviando…" : approveAllowed ? "Solicitar aprovação" : "Solicitar exportação"}
          </Button>
        </>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
