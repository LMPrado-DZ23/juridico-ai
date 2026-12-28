import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Upload, File, X, Pause, Play, AlertTriangle, Info } from "lucide-react";
import { useProcesses } from "@/modules/legal-process/hooks/use-process";
import {
  createUploadController,
  getExtension,
  PHASE2_EXTENSIONS,
  PILOT_EXTENSIONS,
  PROVISIONAL_LIMITS,
  uploadDocumentWithProgress,
  resumeUpload,
  cancelUpload,
  type UploadResume,
  type UploadSnapshot,
} from "../services/multipart-upload";
import { useAuth } from "@/hooks/use-auth";
import {
  forgetPendingUpload,
  readPendingUploads,
  rememberPendingUpload,
  uploadResumeStorageKey,
} from "../services/upload-resume-store";

interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

function validateFile(file: File): string | null {
  const extension = getExtension(file.name);
  if (PHASE2_EXTENSIONS.includes(extension)) {
    return "Áudio e vídeo não são aceitos no piloto. Esses formatos entram na fase 2.";
  }
  if (!PILOT_EXTENSIONS.includes(extension)) {
    return `Formato .${extension || "?"} fora do piloto. Aceitos: ${PILOT_EXTENSIONS.join(", ").toUpperCase()}.`;
  }
  if (file.size > PROVISIONAL_LIMITS.maxFileBytes) {
    return "Arquivo acima do limite provisório de 2 GB por arquivo. Esse limite ainda não foi validado pelo RQ-17.";
  }
  return null;
}

function validateDocumentName(name: string): string | null {
  const trimmed = name.trim();
  const suffix = /^.+\.([^.\\/]+)$/.exec(trimmed)?.[1]?.toLowerCase();
  if (!suffix || /[\\/]/.test(trimmed) || !PILOT_EXTENSIONS.includes(suffix)) {
    return "Mantenha uma extensão permitida no nome do documento, como .pdf ou .png.";
  }
  return null;
}

const PHASE_LABEL: Record<UploadSnapshot["phase"], string> = {
  preparing: "Preparando envio",
  uploading: "Enviando",
  paused: "Pausado",
  saving: "Registrando documento",
  done: "Concluído",
};

const UPLOAD_CONTRACT_AVAILABLE = true;
type ResumeCandidate = UploadResume & { processId: string };

export function DocumentUploadDialog({ open, onOpenChange }: DocumentUploadDialogProps) {
  const queryClient = useQueryClient();
  const { data: processes } = useProcesses();
  const { user, profile } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const filePickerRef = useRef<HTMLButtonElement>(null);
  const controllerRef = useRef<ReturnType<typeof createUploadController> | null>(null);
  const activeUploadIdRef = useRef<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    process_id: "",
  });
  const [snapshot, setSnapshot] = useState<UploadSnapshot | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [resumeCandidates, setResumeCandidates] = useState<ResumeCandidate[]>([]);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeCheckUnavailable, setResumeCheckUnavailable] = useState(false);
  const [resumeUploadId, setResumeUploadId] = useState<string | null>(null);
  const [persistenceWarning, setPersistenceWarning] = useState(false);

  useEffect(() => {
    if (!open) {
      setSelectedFile(null);
      setSnapshot(null);
      setErrorMessage(null);
      setFinished(false);
      setRunning(false);
      setResumeUploadId(null);
      setPersistenceWarning(false);
      setFormData({ name: "", process_id: "" });
      return;
    }
    return () => {
      controllerRef.current?.cancel();
      controllerRef.current = null;
      activeUploadIdRef.current = null;
    };
  }, [open]);

  const resumeStorageKey =
    user?.id && profile?.company_id ? uploadResumeStorageKey(user.id, profile.company_id) : null;

  useEffect(() => {
    if (!open || !resumeStorageKey) {
      setResumeCandidates([]);
      return;
    }

    let active = true;
    let checkUnavailable = false;
    setResumeLoading(true);
    setResumeCheckUnavailable(false);
    const pending = readPendingUploads(resumeStorageKey);
    void Promise.all(
      pending.map(async (reference) => {
        try {
          const session = await resumeUpload(reference.uploadId);
          if (
            session.state !== "initiated" &&
            session.state !== "uploading" &&
            session.state !== "completed"
          ) {
            forgetPendingUpload(resumeStorageKey, reference.uploadId);
            return null;
          }
          if (session.state === "completed" || Date.parse(session.expires_at) <= Date.now()) {
            forgetPendingUpload(resumeStorageKey, reference.uploadId);
            return null;
          }
          return { ...session, processId: session.case_id };
        } catch {
          // Falha de rede ou sessão ainda não autenticada não apaga a referência.
          checkUnavailable = true;
          return null;
        }
      }),
    ).then((candidates) => {
      if (!active) return;
      setResumeCandidates(
        candidates.filter((candidate): candidate is ResumeCandidate => !!candidate),
      );
      setResumeCheckUnavailable(checkUnavailable);
      setResumeLoading(false);
    });

    return () => {
      active = false;
    };
  }, [open, resumeStorageKey]);

  const validation = selectedFile ? validateFile(selectedFile) : null;
  const nameValidation = formData.name.trim() ? validateDocumentName(formData.name) : null;

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setErrorMessage(null);
    setFinished(false);
    if (!formData.name) {
      setFormData((prev) => ({ ...prev, name: file.name }));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      toast.error("Nenhum arquivo selecionado", {
        description: "Selecione um documento para enviar.",
      });
      return;
    }
    if (!formData.name.trim()) {
      toast.error("Campo obrigatório", { description: "Informe um nome para o documento." });
      return;
    }
    if (nameValidation) {
      return;
    }
    if (!formData.process_id) {
      setErrorMessage("Selecione um processo autorizado antes de enviar o documento.");
      return;
    }
    if (validation) {
      setErrorMessage(validation);
      return;
    }

    const controller = createUploadController();
    controllerRef.current = controller;
    activeUploadIdRef.current = resumeUploadId;
    let uploadId = resumeUploadId;
    const isCurrent = () => controllerRef.current === controller;
    setRunning(true);
    setFinished(false);
    setErrorMessage(null);

    try {
      await uploadDocumentWithProgress(
        { ...formData, file: selectedFile },
        controller,
        (next) => {
          if (isCurrent()) setSnapshot(next);
        },
        {
          resumeUploadId: resumeUploadId ?? undefined,
          onSession: (session) => {
            uploadId = session.id;
            if (!isCurrent()) return;
            activeUploadIdRef.current = session.id;
            if (
              !resumeStorageKey ||
              !rememberPendingUpload(resumeStorageKey, { uploadId: session.id })
            ) {
              setPersistenceWarning(true);
            }
          },
        },
      );
      // O servidor confirmou A mesmo que o usuário já tenha aberto o envio B.
      // A atualização do cache usa o processo capturado nesta tentativa.
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      void queryClient.invalidateQueries({
        queryKey: ["inventario"],
        predicate: (query) =>
          query.queryKey[1] === user?.id &&
          query.queryKey[2] === profile?.company_id &&
          query.queryKey[3] === formData.process_id,
      });
      if (resumeStorageKey && uploadId) forgetPendingUpload(resumeStorageKey, uploadId);
      if (!isCurrent()) return;
      setFinished(true);
      const completedUploadId = activeUploadIdRef.current;
      setResumeCandidates((current) =>
        current.filter((candidate) => candidate.id !== completedUploadId),
      );
      activeUploadIdRef.current = null;
      setResumeUploadId(null);
      toast.success("Arquivo enviado", {
        description: "Consulte o inventário do processo para acompanhar a enumeração das páginas.",
      });
    } catch (error) {
      const cancelledUploadId = uploadId;
      if (controller.isCancelled && resumeStorageKey && cancelledUploadId) {
        forgetPendingUpload(resumeStorageKey, cancelledUploadId);
        if (isCurrent()) {
          setResumeCandidates((current) =>
            current.filter((candidate) => candidate.id !== cancelledUploadId),
          );
        }
      }
      if (!isCurrent()) return;
      const message = error instanceof Error ? error.message : "Falha ao enviar o documento.";
      setErrorMessage(message);
      toast.error("Erro ao enviar documento", { description: message });
    } finally {
      if (isCurrent()) {
        setRunning(false);
        controllerRef.current = null;
        activeUploadIdRef.current = null;
      }
    }
  };

  const handleClose = () => {
    controllerRef.current?.cancel();
    controllerRef.current = null;
    activeUploadIdRef.current = null;
    setSelectedFile(null);
    setSnapshot(null);
    setErrorMessage(null);
    setFinished(false);
    setRunning(false);
    setResumeUploadId(null);
    setPersistenceWarning(false);
    setFormData({
      name: "",
      process_id: "",
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : handleClose())}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload de Documento</DialogTitle>
          <DialogDescription>
            Envio multipart tenant-scoped. Depois de recarregar a página, selecione novamente o
            arquivo original para validar e retomar as partes confirmadas pelo servidor.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Limites ainda não validados</AlertTitle>
            <AlertDescription>
              Limite validado pelo RQ-17: nenhum. Os valores abaixo são provisórios e não foram
              testados: 2 GB por arquivo, 20 GB por processo, 500 arquivos e 20.000 páginas por
              processo.
            </AlertDescription>
          </Alert>

          {resumeLoading && <p role="status">Verificando envios que podem ser retomados…</p>}
          {resumeCheckUnavailable && (
            <p role="status" className="text-sm text-muted-foreground">
              Não foi possível validar todos os envios pendentes no servidor. As referências foram
              preservadas; tente novamente quando a conexão estiver disponível.
            </p>
          )}
          {resumeCandidates.length > 0 && (
            <section aria-labelledby="pending-upload-title" className="space-y-2">
              <h3 id="pending-upload-title" className="text-sm font-medium">
                Envios que podem ser retomados
              </h3>
              <ul className="space-y-2">
                {resumeCandidates.map((candidate) => (
                  <li
                    key={candidate.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3"
                  >
                    <span className="min-w-0 text-sm">
                      <span className="block truncate font-medium">{candidate.file_name}</span>
                      <span className="text-muted-foreground">
                        {formatBytes(candidate.size_bytes)} ·{" "}
                        {processes?.find((process) => process.id === candidate.processId)?.title ??
                          "Processo autorizado"}
                      </span>
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setResumeUploadId(candidate.id);
                        setFormData((current) => ({
                          ...current,
                          name: candidate.file_name,
                          process_id: candidate.processId,
                        }));
                        fileInputRef.current?.click();
                      }}
                    >
                      Selecionar arquivo para retomar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        try {
                          await cancelUpload(candidate.id);
                          if (resumeStorageKey) forgetPendingUpload(resumeStorageKey, candidate.id);
                          setResumeCandidates((current) =>
                            current.filter((item) => item.id !== candidate.id),
                          );
                          if (resumeUploadId === candidate.id) {
                            setResumeUploadId(null);
                            setSelectedFile(null);
                          }
                        } catch {
                          setErrorMessage("Não foi possível cancelar a sessão no servidor.");
                        }
                      }}
                    >
                      Cancelar sessão
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">
                O arquivo não fica armazenado no navegador. A retomada compara as partes enviadas
                com o arquivo selecionado antes de continuar.
              </p>
            </section>
          )}
          {persistenceWarning && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Retomada após recarga indisponível</AlertTitle>
              <AlertDescription>
                O navegador bloqueou o armazenamento do identificador da sessão. O envio atual pode
                continuar, mas não será recuperado após recarregar.
              </AlertDescription>
            </Alert>
          )}

          <Alert role="status">
            <Info className="h-4 w-4" />
            <AlertTitle>Vínculo e metadados</AlertTitle>
            <AlertDescription>
              O envio multipart será vinculado ao processo selecionado pelo servidor. Categoria,
              cliente e descrição ainda não fazem parte do contrato e não serão gravados.
            </AlertDescription>
          </Alert>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Estimativa indisponível</AlertTitle>
            <AlertDescription>
              O servidor não retorna estimativa de páginas, tempo e custo antes do processamento, e
              não informa fila nem tempo estimado. Nenhum valor é exibido aqui.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="document-file">Arquivo</Label>
            <div className="flex items-center gap-2 rounded-lg border-2 border-dashed p-3">
              <input
                id="document-file"
                type="file"
                hidden
                ref={fileInputRef}
                accept=".pdf,.pdfa,.tif,.tiff,.jpg,.jpeg,.png,.zip"
                onChange={handleFileSelect}
                disabled={running}
                aria-describedby="document-file-help"
              />
              <button
                ref={filePickerRef}
                type="button"
                disabled={running}
                aria-label={selectedFile ? "Alterar arquivo selecionado" : "Selecionar arquivo"}
                aria-describedby="document-file-help"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-md p-3 hover:bg-muted/50 focus-visible:outline-2"
              >
                {selectedFile ? (
                  <span className="flex items-center gap-2">
                    <File className="h-8 w-8 text-primary" />
                    <span className="text-left">
                      <span className="block text-sm font-medium">{selectedFile.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {formatBytes(selectedFile.size)}
                      </span>
                    </span>
                  </span>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground text-center">
                      Clique para selecionar um arquivo
                      <br />
                      PDF, PDF-A, TIFF, JPEG, PNG ou ZIP
                    </span>
                  </>
                )}
              </button>
              {selectedFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="ml-2"
                  disabled={running}
                  aria-label="Remover arquivo selecionado"
                  onClick={() => {
                    if (fileInputRef.current) fileInputRef.current.value = "";
                    setSelectedFile(null);
                    setSnapshot(null);
                    filePickerRef.current?.focus();
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            <p id="document-file-help" className="text-xs text-muted-foreground">
              Formatos aceitos no piloto: PDF, PDF-A, TIFF, JPEG, PNG ou ZIP. A validação final é
              feita pelo servidor.
            </p>
            {validation && (
              <p className="text-sm text-destructive" role="alert">
                {validation}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="doc-name">Nome do Documento</Label>
              <Input
                id="doc-name"
                required
                value={formData.name}
                disabled={running}
                aria-invalid={!!nameValidation}
                aria-describedby={nameValidation ? "document-name-error" : undefined}
                onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))}
              />
              {nameValidation && (
                <p id="document-name-error" role="alert" className="text-sm text-destructive">
                  {nameValidation}
                </p>
              )}
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="document-process">Processo vinculado</Label>
              <Select
                value={formData.process_id}
                disabled={running || !!resumeUploadId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, process_id: value }))}
              >
                <SelectTrigger id="document-process">
                  <SelectValue placeholder="Selecione um processo autorizado" />
                </SelectTrigger>
                <SelectContent>
                  {processes?.map((process) => (
                    <SelectItem key={process.id} value={process.id}>
                      {process.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {resumeUploadId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setResumeUploadId(null);
                setSelectedFile(null);
                setFormData({ name: "", process_id: "" });
              }}
            >
              Iniciar novo envio
            </Button>
          )}

          {snapshot && (
            <div className="space-y-2 rounded-lg border p-3" aria-live="polite">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{PHASE_LABEL[snapshot.phase]}</span>
                <span className="text-muted-foreground">
                  {`${formatBytes(snapshot.bytesConfirmed)} enviados de ${formatBytes(snapshot.totalBytes)}`}
                </span>
              </div>
              <Progress value={snapshot.percent} aria-label="Progresso do envio" />
              {snapshot.message && (
                <p className="text-xs text-muted-foreground">{snapshot.message}</p>
              )}
              {running && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => controllerRef.current?.pause()}
                    disabled={snapshot.phase !== "uploading"}
                  >
                    <Pause className="mr-1 h-3 w-3" /> Pausar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => controllerRef.current?.resume()}
                    disabled={snapshot.phase !== "paused"}
                  >
                    <Play className="mr-1 h-3 w-3" /> Retomar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => controllerRef.current?.cancel()}
                  >
                    Cancelar envio
                  </Button>
                </div>
              )}
            </div>
          )}

          {errorMessage && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Envio não concluído</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          {finished && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Arquivo registrado</AlertTitle>
              <AlertDescription>
                O envio do arquivo não comprova que suas páginas foram enumeradas ou processadas.
                Consulte o inventário do processo antes de afirmar que os autos estão completos.
              </AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              {running ? "Cancelar e fechar" : "Cancelar"}
            </Button>
            <Button
              type="submit"
              disabled={!UPLOAD_CONTRACT_AVAILABLE || !selectedFile || running || !!validation}
              title="Envio vinculado ao processo selecionado"
            >
              {running ? "Enviando..." : resumeUploadId ? "Retomar envio" : "Enviar documento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
