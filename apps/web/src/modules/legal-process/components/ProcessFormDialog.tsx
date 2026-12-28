import { useRef, useState } from "react";
import { useCreateProcess } from "../hooks/use-process";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProcessFormData, Process, ProcessResponsible } from "../types";
import {
  useUpdateProcess,
  useProcessClasses,
  useProcessSubjects,
  useProcessResponsibles,
  useProcessClients,
} from "../hooks/use-process";
import { useEffect } from "react";
import { isUncertainProcessMutation, processQueryMessage } from "../pages/process-presentation";

interface ProcessFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  process?: Process;
  reconciliationVersion?: number;
}

function processFormValues(process?: Process): Partial<ProcessFormData> {
  if (!process) return { status: "active", priority: "medium" };
  return {
    title: process.title,
    process_number: process.process_number || "",
    client_id: process.client_id || undefined,
    court: process.court || "",
    court_branch: process.court_branch || "",
    status: process.status,
    priority: process.priority || "medium",
    value: process.value == null ? undefined : Number(process.value),
    area: process.area || "",
    description: process.description || "",
    class_id: process.class_id || undefined,
    subject_id: process.subject_id || undefined,
    responsible_user_id: process.responsible_user_id || undefined,
  };
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={`${id}-error`} role="alert" tabIndex={-1} className="text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

export function ProcessFormDialog({
  open,
  onOpenChange,
  process,
  reconciliationVersion = 0,
}: ProcessFormDialogProps) {
  const createProcess = useCreateProcess();
  const updateProcess = useUpdateProcess();
  const clients = useProcessClients();
  const classes = useProcessClasses();
  const subjects = useProcessSubjects();
  const responsibles = useProcessResponsibles();
  const [formData, setFormData] = useState<Partial<ProcessFormData>>(() =>
    processFormValues(process),
  );
  const submitting = useRef(false);
  const [submitError, setSubmitError] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const continueEditing = useRef<HTMLButtonElement>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const lastReconciliation = useRef(reconciliationVersion);
  const lastFormContext = useRef({ open, process, uncertain });

  useEffect(() => {
    if (lastReconciliation.current !== reconciliationVersion) {
      lastReconciliation.current = reconciliationVersion;
      setUncertain(false);
      setSubmitError("");
    }
  }, [reconciliationVersion]);

  useEffect(() => {
    const previous = lastFormContext.current;
    lastFormContext.current = { open, process, uncertain };
    if (
      previous.open === open &&
      previous.process === process &&
      previous.uncertain === uncertain
    ) {
      return;
    }
    if (open && !uncertain) {
      setSubmitError("");
      setFieldErrors({});
      setConfirmDiscard(false);
      setFormData(processFormValues(process));
    }
  }, [open, process, uncertain]);

  useEffect(() => {
    const first = Object.keys(fieldErrors)[0];
    if (!first) return;
    const field = document.getElementById(first);
    if (field && !field.hasAttribute("disabled")) field.focus();
    else document.getElementById(`${first}-error`)?.focus();
  }, [fieldErrors]);

  useEffect(() => {
    if (confirmDiscard) continueEditing.current?.focus();
  }, [confirmDiscard]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current || uncertain || confirmDiscard) return;

    const errors: Record<string, string> = {};
    if (!formData.title?.trim()) errors["process-title"] = "Informe um título para o processo.";
    if (!formData.process_number?.trim())
      errors["process-number"] = "Informe o número do processo.";
    const existingClient = Boolean(process?.client_id && process.client_id === formData.client_id);
    if (
      !formData.client_id ||
      (!existingClient &&
        (!clients.isSuccess ||
          clients.isError ||
          !clients.data?.some((item) => item.id === formData.client_id)))
    ) {
      errors["process-client"] = "Selecione um cliente disponível no catálogo autorizado.";
    }
    for (const [field, id, catalog, previous] of [
      ["process-class", formData.class_id, classes, process?.class_id],
      ["process-subject", formData.subject_id, subjects, process?.subject_id],
      [
        "process-responsible",
        formData.responsible_user_id,
        responsibles,
        process?.responsible_user_id,
      ],
    ] as const) {
      if (
        id &&
        id !== previous &&
        (!catalog.isSuccess || catalog.isError || !catalog.data?.some((item) => item.id === id))
      ) {
        errors[field] = "A seleção não está disponível no catálogo autorizado.";
      }
    }
    setFieldErrors(errors);
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      return;
    }

    submitting.current = true;
    setSubmitError("");
    try {
      if (process) {
        const previous = processFormValues(process);
        const changes = Object.fromEntries(
          Object.entries(formData).filter(
            ([field, value]) => !Object.is(value, previous[field as keyof ProcessFormData]),
          ),
        ) as Partial<ProcessFormData>;
        await updateProcess.mutateAsync({ id: process.id, data: changes });
      } else {
        await createProcess.mutateAsync(formData as ProcessFormData);
      }
      onOpenChange(false);
    } catch (error) {
      if (isUncertainProcessMutation(error)) setUncertain(true);
      setSubmitError(
        isUncertainProcessMutation(error)
          ? "O resultado do envio é incerto. Verifique o resultado na lista de processos antes de repetir."
          : processQueryMessage(error, "o processo"),
      );
    } finally {
      submitting.current = false;
    }
  };

  const updateField = <K extends keyof ProcessFormData>(field: K, value: ProcessFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const requestOpenChange = (next: boolean) => {
    if (submitting.current) return;
    if (!next && JSON.stringify(formData) !== JSON.stringify(processFormValues(process))) {
      setConfirmDiscard(true);
      return;
    }
    onOpenChange(next);
  };

  if (uncertain) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resultado do envio incerto</DialogTitle>
            <DialogDescription role="alert">{submitError}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={() => onOpenChange(false)}>
              Fechar e verificar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={requestOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{process ? "Editar processo" : "Novo processo"}</DialogTitle>
          <DialogDescription>
            {process
              ? "Atualize os dados do processo judicial ou administrativo."
              : "Cadastre um novo processo judicial ou administrativo."}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="process-title">Título do processo</Label>
              <Input
                id="process-title"
                required
                aria-invalid={Boolean(fieldErrors["process-title"])}
                aria-describedby={fieldErrors["process-title"] ? "process-title-error" : undefined}
                placeholder="Ex: Ação de Cobrança - [Nome do Cliente]"
                value={formData.title || ""}
                onChange={(e) => updateField("title", e.target.value)}
              />
              <FieldError id="process-title" message={fieldErrors["process-title"]} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-number">Número do processo</Label>
              <Input
                id="process-number"
                required
                aria-invalid={Boolean(fieldErrors["process-number"])}
                aria-describedby={
                  fieldErrors["process-number"] ? "process-number-error" : undefined
                }
                placeholder="0000000-00.0000.0.00.0000"
                className="rounded-xl border-primary/20 bg-primary/5 focus-visible:ring-primary shadow-inner"
                value={formData.process_number || ""}
                onChange={(e) => updateField("process_number", e.target.value)}
              />
              <FieldError id="process-number" message={fieldErrors["process-number"]} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-client">Cliente</Label>
              <Select
                value={formData.client_id || ""}
                disabled={!clients.isSuccess || clients.isError}
                onValueChange={(val) => updateField("client_id", val)}
              >
                <SelectTrigger
                  id="process-client"
                  aria-invalid={Boolean(fieldErrors["process-client"])}
                  aria-describedby={
                    fieldErrors["process-client"] ? "process-client-error" : undefined
                  }
                >
                  <SelectValue placeholder={process?.client?.name || "Selecione um cliente"} />
                </SelectTrigger>
                <SelectContent>
                  {process?.client_id === formData.client_id &&
                    formData.client_id &&
                    (clients.isError ||
                      !clients.data?.some((client) => client.id === formData.client_id)) && (
                      <SelectItem value={formData.client_id}>
                        {process?.client?.name || "Cliente já vinculado"}
                      </SelectItem>
                    )}
                  {!clients.isError &&
                    clients.data?.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FieldError id="process-client" message={fieldErrors["process-client"]} />
              {clients.isLoading ? (
                <p role="status">Carregando clientes.</p>
              ) : clients.isError ? (
                <p role="status">Catálogo de clientes indisponível até a homologação.</p>
              ) : clients.data?.length === 0 ? (
                <p role="status">Nenhum cliente autorizado disponível.</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-court">Tribunal</Label>
              <Input
                id="process-court"
                placeholder="Ex: TJSP, TRF3, etc."
                value={formData.court || ""}
                onChange={(e) => updateField("court", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-court-branch">Vara / Secretaria</Label>
              <Input
                id="process-court-branch"
                placeholder="Ex: 1ª Vara Cível"
                value={formData.court_branch || ""}
                onChange={(e) => updateField("court_branch", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-status">Status</Label>
              <Select value={formData.status} onValueChange={(val) => updateField("status", val)}>
                <SelectTrigger id="process-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="suspended">Suspenso</SelectItem>
                  <SelectItem value="archived">Arquivado</SelectItem>
                  <SelectItem value="finished">Encerrado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-priority">Prioridade</Label>
              <Select
                value={formData.priority}
                onValueChange={(val) => updateField("priority", val)}
              >
                <SelectTrigger id="process-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-value">Valor da causa</Label>
              <Input
                id="process-value"
                type="number"
                step="0.01"
                placeholder="0,00"
                value={formData.value ?? ""}
                onChange={(e) =>
                  updateField("value", e.target.value === "" ? null : Number(e.target.value))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-area">Área do direito</Label>
              <Input
                id="process-area"
                placeholder="Ex: Civil, Trabalhista..."
                value={formData.area || ""}
                onChange={(e) => updateField("area", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-class">Classe processual</Label>
              <Select
                value={formData.class_id || "none"}
                disabled={!classes.isSuccess || classes.isError}
                onValueChange={(val) => updateField("class_id", val === "none" ? "" : val)}
              >
                <SelectTrigger
                  id="process-class"
                  aria-invalid={Boolean(fieldErrors["process-class"])}
                  aria-describedby={
                    fieldErrors["process-class"] ? "process-class-error" : undefined
                  }
                >
                  <SelectValue placeholder="Selecione uma classe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhuma</SelectItem>
                  {process?.class_id === formData.class_id &&
                    formData.class_id &&
                    (classes.isError ||
                      !classes.data?.some((item) => item.id === formData.class_id)) && (
                      <SelectItem value={formData.class_id}>
                        {process?.class?.name || "Classe já vinculada"}
                      </SelectItem>
                    )}
                  {!classes.isError &&
                    classes.data?.map((c: { id: string; name: string }) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FieldError id="process-class" message={fieldErrors["process-class"]} />
              {classes.isLoading ? (
                <p role="status">Carregando classes.</p>
              ) : classes.isError ? (
                <p role="status">Catálogo de classes indisponível até a homologação.</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-subject">Assunto</Label>
              <Select
                value={formData.subject_id || "none"}
                disabled={!subjects.isSuccess || subjects.isError}
                onValueChange={(val) => updateField("subject_id", val === "none" ? "" : val)}
              >
                <SelectTrigger
                  id="process-subject"
                  aria-invalid={Boolean(fieldErrors["process-subject"])}
                  aria-describedby={
                    fieldErrors["process-subject"] ? "process-subject-error" : undefined
                  }
                >
                  <SelectValue placeholder="Selecione um assunto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {process?.subject_id === formData.subject_id &&
                    formData.subject_id &&
                    (subjects.isError ||
                      !subjects.data?.some((item) => item.id === formData.subject_id)) && (
                      <SelectItem value={formData.subject_id}>
                        {process?.subject?.name || "Assunto já vinculado"}
                      </SelectItem>
                    )}
                  {!subjects.isError &&
                    subjects.data?.map((s: { id: string; name: string }) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FieldError id="process-subject" message={fieldErrors["process-subject"]} />
              {subjects.isLoading ? (
                <p role="status">Carregando assuntos.</p>
              ) : subjects.isError ? (
                <p role="status">Catálogo de assuntos indisponível até a homologação.</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-responsible">Responsável</Label>
              <Select
                value={formData.responsible_user_id || "none"}
                disabled={!responsibles.isSuccess || responsibles.isError}
                onValueChange={(val) =>
                  updateField("responsible_user_id", val === "none" ? "" : val)
                }
              >
                <SelectTrigger
                  id="process-responsible"
                  aria-invalid={Boolean(fieldErrors["process-responsible"])}
                  aria-describedby={
                    fieldErrors["process-responsible"] ? "process-responsible-error" : undefined
                  }
                >
                  <SelectValue placeholder="Selecione um responsável" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Não atribuído</SelectItem>
                  {process?.responsible_user_id === formData.responsible_user_id &&
                    formData.responsible_user_id &&
                    (responsibles.isError ||
                      !responsibles.data?.some(
                        (item) => item.id === formData.responsible_user_id,
                      )) && (
                      <SelectItem value={formData.responsible_user_id}>
                        {process?.responsible?.full_name || "Responsável já vinculado"}
                      </SelectItem>
                    )}
                  {!responsibles.isError &&
                    responsibles.data?.map((r: ProcessResponsible) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.full_name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FieldError id="process-responsible" message={fieldErrors["process-responsible"]} />
              {responsibles.isLoading ? (
                <p role="status">Carregando responsáveis.</p>
              ) : responsibles.isError ? (
                <p role="status">Lista de responsáveis indisponível.</p>
              ) : null}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="process-description">Descrição / observações</Label>
              <Textarea
                id="process-description"
                value={formData.description || ""}
                onChange={(e) => updateField("description", e.target.value)}
              />
            </div>
          </div>

          {submitError && <p role="alert">{submitError}</p>}
          {confirmDiscard ? (
            <div role="alert" className="space-y-3 rounded-md border p-4">
              <p>Existem alterações não salvas. Deseja descartá-las?</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  ref={continueEditing}
                  type="button"
                  variant="outline"
                  onClick={() => setConfirmDiscard(false)}
                >
                  Continuar editando
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setFormData(processFormValues(process));
                    setConfirmDiscard(false);
                    onOpenChange(false);
                  }}
                >
                  Descartar alterações
                </Button>
              </div>
            </div>
          ) : (
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={createProcess.isPending || updateProcess.isPending}
                onClick={() => requestOpenChange(false)}
              >
                {uncertain ? "Fechar e verificar" : "Cancelar"}
              </Button>
              <Button
                type="submit"
                disabled={
                  uncertain ||
                  createProcess.isPending ||
                  updateProcess.isPending ||
                  (!process && (!clients.isSuccess || clients.isError || !clients.data?.length))
                }
              >
                {createProcess.isPending || updateProcess.isPending
                  ? "Salvando..."
                  : "Salvar processo"}
              </Button>
            </DialogFooter>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
