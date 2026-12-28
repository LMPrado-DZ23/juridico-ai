import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiClientError } from "@/services/api-client";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useCreateProcess } from "../hooks/use-process";
import type { ProcessFormData } from "../types";

const initialData = (): ProcessFormData => ({
  title: "",
  process_number: "",
  client_id: "",
  court: "",
  court_branch: "",
  status: "active",
  priority: "medium",
  area: "",
  description: "",
});

/** Cadastro com os campos aceitos pelo contrato de casos. */
export function NewCaseDialog({
  open,
  onOpenChange,
  onReturnFocus,
  onReviewList,
  onReset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReturnFocus?: () => void;
  onReviewList?: () => Promise<"complete" | "partial" | "failed">;
  onReset?: () => void;
}) {
  const create = useCreateProcess();
  const online = useOnlineStatus();
  const [data, setData] = useState(initialData);
  const [error, setError] = useState("");
  const [titleError, setTitleError] = useState("");
  const [checkingList, setCheckingList] = useState(false);
  const [reviewResult, setReviewResult] = useState<"complete" | "partial" | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const sending = useRef(false);
  const checking = useRef(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (confirmDiscard) continueRef.current?.focus();
  }, [confirmDiscard]);
  const dirty = JSON.stringify(data) !== JSON.stringify(initialData());

  function reset() {
    setData(initialData());
    setError("");
    setTitleError("");
    setConfirmDiscard(false);
    setUncertain(false);
    setReviewResult(null);
    onReset?.();
  }

  function requestClose(next: boolean) {
    if (next) return onOpenChange(true);
    if (sending.current) return;
    if (uncertain) return;
    if (dirty) return setConfirmDiscard(true);
    reset();
    onOpenChange(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || checking.current || !online || uncertain || confirmDiscard) return;
    if (!data.title.trim()) {
      setTitleError("Informe um título para o caso.");
      titleRef.current?.focus();
      return;
    }
    sending.current = true;
    setError("");
    setTitleError("");
    try {
      await create.mutateAsync({ ...data, title: data.title.trim() });
      reset();
      onOpenChange(false);
    } catch (cause) {
      const definitive =
        cause instanceof ApiClientError &&
        [
          "validation",
          "forbidden",
          "unauthorized",
          "expired",
          "conflict",
          "rate_limited",
          "payload_too_large",
        ].includes(cause.kind);
      setUncertain(!definitive);
      setReviewResult(null);
      setError(
        definitive
          ? "Não foi possível cadastrar o caso. Confira os dados e sua permissão antes de tentar novamente."
          : "Não foi possível confirmar o cadastro. Confira a lista de casos antes de tentar novamente para evitar duplicidade.",
      );
    } finally {
      sending.current = false;
    }
  }

  function update<K extends keyof ProcessFormData>(key: K, value: ProcessFormData[K]) {
    setData((previous) => ({ ...previous, [key]: value }));
    if (key === "title") setTitleError("");
  }

  async function reviewList() {
    if (!onReviewList || checking.current || sending.current) return;
    checking.current = true;
    setReviewResult(null);
    setCheckingList(true);
    try {
      const result = await onReviewList();
      if (result === "failed") {
        setError("Não foi possível atualizar a lista. Confira novamente antes de reenviar.");
      } else {
        setReviewResult(result);
        onOpenChange(false);
      }
    } catch {
      setError("Não foi possível atualizar a lista. Confira novamente antes de reenviar.");
    } finally {
      checking.current = false;
      setCheckingList(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={requestClose}>
      <DialogContent
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
        onCloseAutoFocus={(event) => {
          if (onReturnFocus) {
            event.preventDefault();
            onReturnFocus();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Novo caso</DialogTitle>
          <DialogDescription>
            Cadastre um caso com os dados disponíveis. O vínculo com cliente depende de uma consulta
            autorizada ainda indisponível.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="case-title">Título do caso</Label>
              <Input
                id="case-title"
                ref={titleRef}
                aria-required="true"
                aria-invalid={!!titleError}
                aria-describedby={titleError ? "case-title-error" : undefined}
                maxLength={240}
                value={data.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="case-number">Número do processo (opcional)</Label>
              <Input
                id="case-number"
                maxLength={80}
                value={data.process_number}
                onChange={(e) => update("process_number", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="case-area">Área do direito (opcional)</Label>
              <Input
                id="case-area"
                maxLength={120}
                value={data.area ?? ""}
                onChange={(e) => update("area", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="case-court">Tribunal (opcional)</Label>
              <Input
                id="case-court"
                maxLength={120}
                value={data.court}
                onChange={(e) => update("court", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="case-branch">Vara ou secretaria (opcional)</Label>
              <Input
                id="case-branch"
                maxLength={160}
                value={data.court_branch}
                onChange={(e) => update("court_branch", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="case-status">Status</Label>
              <select
                id="case-status"
                className="min-h-11 w-full rounded-md border bg-background px-3"
                value={data.status}
                onChange={(e) => update("status", e.target.value)}
              >
                <option value="active">Ativo</option>
                <option value="suspended">Suspenso</option>
                <option value="finished">Encerrado</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="case-priority">Prioridade</Label>
              <select
                id="case-priority"
                className="min-h-11 w-full rounded-md border bg-background px-3"
                value={data.priority}
                onChange={(e) => update("priority", e.target.value)}
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="case-description">Descrição (opcional)</Label>
              <Textarea
                id="case-description"
                maxLength={20000}
                value={data.description ?? ""}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>
          </div>
          {!online && <p role="status">Sem conexão. Seus dados permanecem neste formulário.</p>}
          {titleError && (
            <p id="case-title-error" role="alert">
              {titleError}
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          {uncertain && onReviewList && (
            <Button
              type="button"
              variant="outline"
              disabled={checkingList}
              onClick={() => void reviewList()}
            >
              {checkingList ? "Atualizando lista…" : "Atualizar e conferir a lista"}
            </Button>
          )}
          {uncertain && reviewResult === "partial" && (
            <p role="status">
              A lista pode estar incompleta. Confirme o cadastro também por outra fonte antes de
              reenviar.
            </p>
          )}
          {uncertain && reviewResult && (
            <Button
              type="button"
              variant="outline"
              disabled={checkingList}
              onClick={() => {
                if (checking.current) return;
                reset();
                onOpenChange(false);
              }}
            >
              Caso já criado, encerrar rascunho
            </Button>
          )}
          {uncertain && (
            <Button
              type="button"
              variant="outline"
              disabled={checkingList || !reviewResult}
              onClick={() => {
                if (checking.current || !reviewResult) return;
                setUncertain(false);
                setError("");
              }}
            >
              Conferi a lista e posso tentar novamente
            </Button>
          )}
          {confirmDiscard && (
            <div
              role="group"
              aria-labelledby="discard-title"
              className="space-y-2 rounded-md border p-3"
            >
              <p id="discard-title" role="alert">
                Descartar os dados preenchidos?
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  ref={continueRef}
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setConfirmDiscard(false);
                    cancelRef.current?.focus();
                  }}
                >
                  Continuar preenchendo
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    reset();
                    onOpenChange(false);
                  }}
                >
                  Descartar dados
                </Button>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              ref={cancelRef}
              type="button"
              variant="outline"
              disabled={create.isPending}
              onClick={() => requestClose(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={create.isPending || !online || uncertain || confirmDiscard}
            >
              {create.isPending ? "Salvando…" : "Salvar caso"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
