import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DraftWorkspaceCreateSchema,
  DraftWorkspaceSaveSchema,
  type DraftWorkspaceCreate,
  type DraftWorkspaceSave,
  type DraftWorkspaceVersion,
} from "@dz23/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DraftVersionComparison } from "./DraftVersionComparison";
import { DraftVersionEditor, DraftValidationError } from "./DraftVersionEditor";
import { draftWorkspaceService } from "../services/draftWorkspaceService";
import { ApiClientError } from "@/services/api-client";
import { useOnlineStatus } from "@/hooks/use-online-status";

type Operation =
  | { kind: "create"; key: string; input: DraftWorkspaceCreate }
  | { kind: "save"; key: string; id: string; input: DraftWorkspaceSave };
type Props = {
  userId: string;
  companyId: string;
  canCreate: boolean;
  canEdit: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  service?: typeof draftWorkspaceService;
};

// O consumidor remonta a área quando a identidade ou empresa muda.
export function DraftWorkspace({
  userId,
  companyId,
  canCreate,
  canEdit,
  onDirtyChange,
  service = draftWorkspaceService,
}: Props) {
  const client = useQueryClient();
  const online = useOnlineStatus();
  const scope = { userId, companyId };
  const key = ["draft-workspace", userId, companyId] as const;
  const [cursor, setCursor] = useState<string | null>(null);
  const [history, setHistory] = useState<(string | null)[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [version, setVersion] = useState<number | null>(null);
  const [comparison, setComparison] = useState<{ draftId: string; version: number } | null>(null);
  const [pinned, setPinned] = useState<DraftWorkspaceVersion | null>(null);
  const [versionCursor, setVersionCursor] = useState<string | null>(null);
  const [versionHistory, setVersionHistory] = useState<(string | null)[]>([]);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");
  const [pending, setPending] = useState<Operation | null>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const [editorRevision, setEditorRevision] = useState(0);
  const [minimumVersion, setMinimumVersion] = useState<number | null>(null);
  const [confirmedVersion, setConfirmedVersion] = useState<DraftWorkspaceVersion | null>(null);
  const [conflict, setConflict] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const dirty = useRef(false);
  const navigationEpoch = useRef(0);
  function markDirty(value: boolean) {
    dirty.current = value;
    if (!value) setPinned(null);
    onDirtyChange?.(value);
  }
  const mayNavigate = () => {
    if (!dirty.current) return true;
    if (!window.confirm("Descartar as alteracoes locais desta minuta?")) return false;
    markDirty(false);
    if (creating) {
      setTitle("");
      setCategory("");
      setContent("");
    }
    return true;
  };
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  const titleInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (creating) titleInput.current?.focus();
  }, [creating]);
  const versionsHeading = useRef<HTMLHeadingElement>(null);
  const recovery = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected) versionsHeading.current?.focus();
  }, [selected]);
  useEffect(() => {
    if (failed) recovery.current?.focus();
  }, [failed]);
  const inFlight = useRef(false);
  const active = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      active.current?.abort();
    },
    [],
  );

  const list = useQuery({
    queryKey: [...key, "list", cursor],
    enabled: online,
    queryFn: ({ signal }) => service.list({ ...scope, signal }, cursor),
    retry: false,
  });
  const versions = useQuery({
    queryKey: [...key, "versions", selected, versionCursor],
    queryFn: ({ signal }) => service.versions({ ...scope, signal }, selected!, versionCursor),
    enabled: online && Boolean(selected),
    retry: false,
  });
  const current = versions.isError
    ? undefined
    : versions.data?.items.find((item) => version === null || item.version === version);
  const comparisonVersions =
    !versions.isError && online
      ? (versions.data?.items ?? []).filter(
          (item) => item.draft_id === selected && item.company_id === companyId,
        )
      : [];
  const comparisonVersion =
    comparison?.draftId === selected
      ? comparisonVersions.find(
          (item) => item.version === comparison.version && item.version !== current?.version,
        )
      : undefined;
  const confirmed = confirmedVersion?.draft_id === selected ? confirmedVersion : null;
  const editorVersion = pinned?.draft_id === selected ? pinned : (confirmed ?? current);
  const remoteCurrent = versions.data?.current_version;
  const changedRemotely = Boolean(
    pinned && remoteCurrent !== undefined && pinned.version !== remoteCurrent,
  );
  useEffect(() => {
    if (
      confirmedVersion &&
      versions.data?.items.some(
        (item) =>
          item.draft_id === confirmedVersion.draft_id && item.version === confirmedVersion.version,
      )
    )
      setConfirmedVersion(null);
  }, [confirmedVersion, versions.data]);
  const locked = Boolean(pending) || sending;

  async function execute(op: Operation) {
    if (inFlight.current) throw new Error("Operação em andamento.");
    inFlight.current = true;
    const controller = new AbortController();
    active.current = controller;
    const previouslyUncertain = failed;
    setPending(op);
    setSending(true);
    setFailed(false);
    setNotice("");
    try {
      const requestScope = { ...scope, signal: controller.signal };
      const result =
        op.kind === "create"
          ? await service.create(requestScope, op.input, op.key)
          : await service.save(requestScope, op.id, op.input, op.key);
      if (controller.signal.aborted) return;
      if (op.kind === "save" && "draft_id" in result) {
        setMinimumVersion(result.version);
        setConfirmedVersion(result);
        setConflict(false);
      }
      if (op.kind === "create" && "id" in result) {
        setMinimumVersion(null);
        setConfirmedVersion(null);
        setConflict(false);
        setSelected(result.id);
        setCreating(false);
        setTitle("");
        setCategory("");
        setContent("");
      }
      setVersion(null);
      setVersionCursor(null);
      setVersionHistory([]);
      markDirty(false);
      setEditorRevision((n) => n + 1);
      setPending(null);
      setNotice("Operação confirmada pelo serviço.");
      requestAnimationFrame(() => statusRef.current?.focus());
      await client.invalidateQueries({ queryKey: key });
    } catch (error) {
      if (
        !previouslyUncertain &&
        error instanceof ApiClientError &&
        [
          "unauthorized",
          "forbidden",
          "not_found",
          "conflict",
          "validation",
          "payload_too_large",
        ].includes(error.kind)
      ) {
        const message =
          error.kind === "conflict"
            ? "A versão mudou. Consulte a versão atual antes de salvar."
            : error.kind === "unauthorized"
              ? "Sua sessão expirou. Entre novamente."
              : error.kind === "forbidden"
                ? "Você não tem permissão para esta operação."
                : "O serviço recusou a operação. Revise os dados antes de tentar novamente.";
        setPending(null);
        if (error.kind === "conflict") setConflict(true);
        if (op.kind === "create") setNotice(message);
        throw new DraftValidationError(message);
      }
      if (!controller.signal.aborted) setFailed(true);
      throw error;
    } finally {
      inFlight.current = false;
      if (!controller.signal.aborted) setSending(false);
    }
  }
  function create(event: FormEvent) {
    event.preventDefault();
    if (!online || !canCreate || locked) return;
    if (
      !DraftWorkspaceCreateSchema.safeParse({ title, category, content }).success ||
      !title.trim() ||
      !category.trim() ||
      !content.trim()
    ) {
      setNotice("Revise os campos e os limites antes de criar a minuta.");
      return;
    }
    void execute({
      kind: "create",
      key: crypto.randomUUID(),
      input: { title, category, content },
    }).catch(() => {});
  }
  function save(text: string, baseVersion: number) {
    if (!online || !canEdit || !selected || locked)
      return Promise.reject(new Error("Edição indisponível."));
    if (!DraftWorkspaceSaveSchema.safeParse({ content: text, base_version: baseVersion }).success) {
      return Promise.reject(
        new DraftValidationError("O texto excede os limites permitidos. Revise antes de salvar."),
      );
    }
    return execute({
      kind: "save",
      key: crypto.randomUUID(),
      id: selected,
      input: { content: text, base_version: baseVersion },
    });
  }
  function select(id: string) {
    if (locked || selected === id || !mayNavigate()) return;
    navigationEpoch.current += 1;
    setSelected(id);
    setComparison(null);
    setMinimumVersion(null);
    setConfirmedVersion(null);
    setConflict(false);
    setCreating(false);
    setVersion(null);
    setVersionCursor(null);
    setVersionHistory([]);
    setNotice("");
  }
  return (
    <section className="space-y-5" aria-label="Área de minutas">
      {!online && (
        <p role="status">Sem conexão. Minutas e alterações ficam indisponíveis até reconectar.</p>
      )}
      <div hidden={!online} className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold">Minutas do escritório</h2>
          {canCreate && (
            <Button
              type="button"
              disabled={locked}
              onClick={() => {
                if (!mayNavigate()) return;
                navigationEpoch.current += 1;
                setCreating(true);
                setSelected(null);
                setNotice("");
              }}
            >
              Nova minuta
            </Button>
          )}
        </div>
        <p ref={statusRef} tabIndex={-1} role="status">
          {notice}
        </p>
        <p role="status" className="sr-only">
          {list.isSuccess ? "Minutas nesta página: " + list.data.items.length : ""}
        </p>
        {creating && (
          <form className="space-y-3" onSubmit={create}>
            <Label htmlFor="draft-title">Título</Label>
            <Input
              ref={titleInput}
              id="draft-title"
              required
              maxLength={200}
              value={title}
              disabled={locked}
              onChange={(e) => {
                setTitle(e.target.value);
                markDirty(true);
              }}
            />
            <Label htmlFor="draft-category">Categoria</Label>
            <Input
              id="draft-category"
              required
              maxLength={80}
              value={category}
              disabled={locked}
              onChange={(e) => {
                setCategory(e.target.value);
                markDirty(true);
              }}
            />
            <Label htmlFor="draft-content">Texto inicial</Label>
            <Textarea
              id="draft-content"
              required
              value={content}
              disabled={locked}
              onChange={(e) => {
                setContent(e.target.value);
                markDirty(true);
              }}
            />
            <Button
              type="submit"
              disabled={locked || !title.trim() || !category.trim() || !content.trim()}
            >
              Criar minuta
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={locked}
              onClick={() => {
                if (mayNavigate()) setCreating(false);
              }}
            >
              Fechar formulário
            </Button>
          </form>
        )}
        {list.isPending ? (
          <p role="status">Carregando minutas…</p>
        ) : list.isError ? (
          <div role="alert">
            Não foi possível consultar as minutas.{" "}
            <Button type="button" onClick={() => void list.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : list.data.items.length === 0 ? (
          <p>Nenhuma minuta autorizada encontrada.</p>
        ) : (
          <ul className="space-y-2">
            {list.data.items.map((item) => (
              <li key={item.id}>
                <Button
                  type="button"
                  variant="outline"
                  disabled={locked}
                  aria-pressed={selected === item.id}
                  onClick={() => select(item.id)}
                >
                  {item.title} · versão {item.version} · {item.status}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {list.isSuccess && (
          <nav aria-label="Páginas de minutas" className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={locked || !history.length}
              onClick={() => {
                setCursor(history[history.length - 1] ?? null);
                setHistory((h) => h.slice(0, -1));
              }}
            >
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={locked || !list.data.next_cursor}
              onClick={() => {
                setHistory((h) => [...h, cursor]);
                setCursor(list.data.next_cursor);
              }}
            >
              Próxima
            </Button>
          </nav>
        )}
        {selected && (
          <section aria-label="Versões da minuta" className="space-y-3">
            <h2 ref={versionsHeading} tabIndex={-1} className="text-xl font-semibold">
              Versões da minuta
            </h2>
            {versions.isPending ? (
              <p role="status">Carregando versões…</p>
            ) : versions.isError && pinned ? null : versions.isError ? (
              <div role="alert">
                Não foi possível consultar as versões.{" "}
                <Button type="button" onClick={() => void versions.refetch()}>
                  Tentar novamente
                </Button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {versions.data.items.map((item) => (
                    <Button
                      key={item.version}
                      type="button"
                      variant="outline"
                      aria-pressed={current?.version === item.version}
                      disabled={locked}
                      onClick={() => {
                        if (current?.version !== item.version && mayNavigate()) {
                          setConfirmedVersion(null);
                          setConflict(false);
                          navigationEpoch.current += 1;
                          setVersion(item.version);
                        }
                      }}
                    >
                      Versão {item.version}
                    </Button>
                  ))}
                </div>
                {!versions.data.items.length && <p>Nenhuma versão autorizada encontrada.</p>}
                <nav aria-label="Páginas de versões" className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={locked || !versionHistory.length}
                    onClick={() => {
                      if (!mayNavigate()) return;
                      setConfirmedVersion(null);
                      setConflict(false);
                      navigationEpoch.current += 1;
                      setVersionCursor(versionHistory[versionHistory.length - 1] ?? null);
                      setVersionHistory((h) => h.slice(0, -1));
                      setVersion(null);
                    }}
                  >
                    Versões anteriores
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={locked || !versions.data.next_cursor}
                    onClick={() => {
                      if (!mayNavigate()) return;
                      setConfirmedVersion(null);
                      setConflict(false);
                      navigationEpoch.current += 1;
                      setVersionHistory((h) => [...h, versionCursor]);
                      setVersionCursor(versions.data.next_cursor);
                      setVersion(null);
                    }}
                  >
                    Próximas versões
                  </Button>
                </nav>
              </>
            )}
            {current && comparisonVersions.length > 1 && (
              <section aria-label="Comparação de versões" className="space-y-3">
                <Label htmlFor="compare-draft-version">Comparar a versão aberta com</Label>
                <select
                  id="compare-draft-version"
                  className="block rounded-md border bg-background p-2"
                  value={comparisonVersion?.version ?? ""}
                  disabled={locked}
                  onChange={(event) => {
                    const value = event.target.value;
                    setComparison(
                      value === "" ? null : { draftId: current.draft_id, version: Number(value) },
                    );
                  }}
                >
                  <option value="">Selecione uma versão</option>
                  {comparisonVersions
                    .filter((item) => item.version !== current.version)
                    .map((item) => (
                      <option key={item.version} value={item.version}>
                        Versão {item.version}
                      </option>
                    ))}
                </select>
                {comparisonVersion && comparisonVersion.version !== current.version && (
                  <DraftVersionComparison previous={comparisonVersion} current={current} />
                )}
              </section>
            )}
            {editorVersion && (
              <DraftVersionEditor
                key={
                  selected +
                  ":" +
                  (versionCursor ?? "inicio") +
                  ":" +
                  editorVersion.version +
                  ":" +
                  editorRevision
                }
                version={editorVersion.version}
                content={editorVersion.content}
                references={editorVersion.references}
                managedOperation
                canEdit={
                  canEdit &&
                  !locked &&
                  !versions.isError &&
                  editorVersion.version === remoteCurrent &&
                  (minimumVersion === null || editorVersion.version >= minimumVersion) &&
                  editorVersion.draft_id === selected
                }
                onDirtyChange={(value) => {
                  if (value) setPinned(editorVersion);
                  markDirty(value);
                }}
                onSave={save}
              />
            )}
            {(changedRemotely || conflict) && (
              <div role="alert">
                A versão remota mudou. Seu texto local continua disponível para cópia.
                <Button
                  type="button"
                  variant="outline"
                  disabled={locked}
                  onClick={() => {
                    const epoch = navigationEpoch.current;
                    void (async () => {
                      try {
                        const fresh = await client.fetchQuery({
                          queryKey: [...key, "versions", selected, null],
                          queryFn: ({ signal }) =>
                            service.versions({ ...scope, signal }, selected, null),
                          staleTime: 0,
                        });
                        if (navigationEpoch.current !== epoch) return;
                        if (conflict && pinned && fresh.current_version <= pinned.version) {
                          setNotice(
                            "A versao atual ainda nao foi confirmada. O texto local foi preservado.",
                          );
                          return;
                        }
                        if (!fresh.items.some((item) => item.version === fresh.current_version)) {
                          setNotice("A versao atual nao foi retornada pelo servico.");
                          return;
                        }
                        if (!mayNavigate()) return;
                        setConfirmedVersion(null);
                        setConflict(false);
                        setVersion(null);
                        setVersionCursor(null);
                        setVersionHistory([]);
                        setEditorRevision((n) => n + 1);
                      } catch {
                        if (navigationEpoch.current !== epoch) return;
                        setNotice(
                          "Nao foi possivel consultar a versao atual. O texto local foi preservado.",
                        );
                      }
                    })();
                  }}
                >
                  Consultar versão atual
                </Button>
              </div>
            )}
            {pinned && versions.isError && (
              <div role="alert">
                O texto local foi preservado. A consulta das versões falhou.
                <Button type="button" onClick={() => void versions.refetch()}>
                  Tentar novamente
                </Button>
              </div>
            )}
          </section>
        )}
        {failed && pending && (
          <div ref={recovery} tabIndex={-1} role="alert" className="space-y-2">
            <p>
              Não foi possível confirmar a operação. A solicitação pode ter sido concluída. Repita a
              mesma operação para confirmar o resultado antes de continuar.
            </p>
            <Button
              type="button"
              disabled={sending}
              onClick={() => void execute(pending).catch(() => {})}
            >
              Repetir mesma operação
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
