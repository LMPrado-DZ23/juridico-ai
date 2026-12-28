import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
  type UploadSnapshot,
} from "../services/multipart-upload";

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

const PHASE_LABEL: Record<UploadSnapshot["phase"], string> = {
  preparing: "Preparando envio",
  uploading: "Enviando",
  paused: "Pausado",
  saving: "Registrando documento",
  done: "Concluído",
};

export function DocumentUploadDialog({ open, onOpenChange }: DocumentUploadDialogProps) {
  const queryClient = useQueryClient();
  const { data: processes } = useProcesses();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const controllerRef = useRef<ReturnType<typeof createUploadController> | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    process_id: "",
  });
  const [snapshot, setSnapshot] = useState<UploadSnapshot | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const validation = selectedFile ? validateFile(selectedFile) : null;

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
    if (!formData.process_id) {
      toast.error("Campo obrigatório", { description: "Selecione o processo de destino." });
      return;
    }
    if (validation) {
      setErrorMessage(validation);
      return;
    }

    const controller = createUploadController();
    controllerRef.current = controller;
    setRunning(true);
    setFinished(false);
    setErrorMessage(null);

    try {
      await uploadDocumentWithProgress(
        { ...formData, file: selectedFile, name: selectedFile.name },
        controller,
        setSnapshot,
      );
      setFinished(true);
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Arquivo enviado", {
        description: "O servidor registrou o documento e calculará o inventário em seguida.",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Falha ao enviar o documento.";
      setErrorMessage(message);
      toast.error("Erro ao enviar documento", { description: message });
    } finally {
      setRunning(false);
      controllerRef.current = null;
    }
  };

  const handleClose = () => {
    controllerRef.current?.cancel();
    controllerRef.current = null;
    setSelectedFile(null);
    setSnapshot(null);
    setErrorMessage(null);
    setFinished(false);
    setRunning(false);
    setFormData({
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
            Envio por partes com pausa e retomada. O envio continua nesta aba; não há envio em
            segundo plano.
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

          <Alert role="status">
            <Info className="h-4 w-4" />
            <AlertTitle>Upload seguro por partes</AlertTitle>
            <AlertDescription>
              A sessão, as cotas e o tenant são determinados pelo servidor autenticado. O navegador
              envia somente as partes para a API e pode retomar uma parte idempotente.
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
            <Label>Arquivo</Label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <input
                type="file"
                className="hidden"
                ref={fileInputRef}
                accept=".pdf,.tif,.tiff,.jpg,.jpeg,.png,.zip"
                onChange={handleFileSelect}
                disabled={running}
              />
              {selectedFile ? (
                <div className="flex items-center gap-2">
                  <File className="h-8 w-8 text-primary" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(selectedFile.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="ml-2"
                    disabled={running}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedFile(null);
                      setSnapshot(null);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground text-center">
                    Clique para selecionar um arquivo
                    <br />
                    PDF, PDF-A, TIFF, JPEG, PNG ou ZIP
                  </p>
                </>
              )}
            </div>
            {validation && (
              <p className="text-sm text-destructive" role="alert">
                {validation}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label>Processo Vinculado</Label>
              <Select
                required
                value={formData.process_id}
                disabled={running}
                onValueChange={(value) => setFormData({ process_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um processo (opcional)" />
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

          {snapshot && (
            <div className="space-y-2 rounded-lg border p-3" aria-live="polite">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{PHASE_LABEL[snapshot.phase]}</span>
                <span className="text-muted-foreground">
                  {snapshot.resumable
                    ? `${formatBytes(snapshot.bytesConfirmed)} confirmados de ${formatBytes(snapshot.totalBytes)}`
                    : "Retomada por partes indisponível neste ambiente"}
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
                O servidor ainda não informa o inventário por página. Não é possível afirmar que os
                autos estão completos nem quantas páginas ficaram pendentes, ilegíveis ou com falha.
              </AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              {running ? "Cancelar e fechar" : "Cancelar"}
            </Button>
            <Button
              type="submit"
              disabled={!selectedFile || !formData.process_id || running || !!validation}
            >
              {running ? "Enviando..." : "Enviar documento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
