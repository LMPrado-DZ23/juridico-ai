import { useState } from "react";
import { Gavel } from "lucide-react";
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
import { useClients } from "@/modules/crm/hooks/use-crm";
import { ProcessFormData, Process, ProcessResponsible } from "../types";
import {
  useUpdateProcess,
  useProcessClasses,
  useProcessSubjects,
  useProcessResponsibles,
} from "../hooks/use-process";
import { useEffect } from "react";
import { useProcessLookup } from "@/hooks/external/use-external-api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ProcessFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  process?: Process;
}

export function ProcessFormDialog({ open, onOpenChange, process }: ProcessFormDialogProps) {
  const createProcess = useCreateProcess();
  const updateProcess = useUpdateProcess();
  const { data: clients } = useClients();
  const { data: classes } = useProcessClasses();
  const { data: subjects } = useProcessSubjects();
  const { data: responsibles } = useProcessResponsibles();
  const [formData, setFormData] = useState<Partial<ProcessFormData>>({});
  const { data: processData, isFetching: isFetchingProcess } = useProcessLookup(
    formData.process_number || "",
  );

  useEffect(() => {
    if (processData) {
      setFormData((prev) => ({
        ...prev,
        title: processData.title || prev.title,
        court: processData.court || prev.court,
        court_branch: processData.court_branch || prev.court_branch,
        area: processData.area || prev.area,
        value: processData.value || prev.value,
        description: `Dados importados da consulta pública em ${new Date().toLocaleDateString()}\n\n${processData.summary || ""}`,
      }));
      toast.success("Dados do processo importados com sucesso");
    }
  }, [processData]);

  useEffect(() => {
    if (open) {
      if (process) {
        setFormData({
          title: process.title,
          process_number: process.process_number || "",
          client_id: process.client_id || undefined,
          court: process.court || "",
          court_branch: process.court_branch || "",
          status: process.status,
          priority: process.priority || "medium",
          value: process.value ? Number(process.value) : undefined,
          area: process.area || "",
          description: process.description || "",
          class_id: process.class_id || undefined,
          subject_id: process.subject_id || undefined,
          responsible_user_id: process.responsible_user_id || undefined,
        });
      } else {
        setFormData({
          status: "active",
          priority: "medium",
        });
      }
    }
  }, [open, process]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title?.trim()) {
      toast.error("Campo obrigatório", { description: "Informe um título para o processo" });
      return;
    }

    if (!formData.client_id) {
      toast.error("Campo obrigatório", { description: "Selecione um cliente para este processo" });
      return;
    }

    if (process) {
      await updateProcess.mutateAsync({ id: process.id, data: formData });
    } else {
      await createProcess.mutateAsync(formData as ProcessFormData);
    }
    onOpenChange(false);
  };

  const updateField = <K extends keyof ProcessFormData>(field: K, value: ProcessFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{process ? "Editar processo" : "Novo processo"}</DialogTitle>
          <DialogDescription>
            {process
              ? "Atualize os dados do processo judicial ou administrativo."
              : "Cadastre um novo processo judicial ou administrativo."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="process-title">Título do processo</Label>
              <Input
                id="process-title"
                required
                placeholder="Ex: Ação de Cobrança - [Nome do Cliente]"
                value={formData.title || ""}
                onChange={(e) => updateField("title", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="process-number"
                className="flex items-center gap-2 text-primary font-bold"
              >
                <Gavel className="h-4 w-4" />
                Número do Processo{" "}
                {isFetchingProcess && <Loader2 className="h-3 w-3 animate-spin" />}
              </Label>
              <Input
                id="process-number"
                required
                placeholder="0000000-00.0000.0.00.0000"
                className="rounded-xl border-primary/20 bg-primary/5 focus-visible:ring-primary shadow-inner"
                value={formData.process_number || ""}
                onChange={(e) => updateField("process_number", e.target.value)}
              />
              <p className="text-[10px] text-muted-foreground italic px-2">
                Preenchimento automático via APIs públicas ativado.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-client">Cliente</Label>
              <Select
                value={formData.client_id}
                onValueChange={(val) => updateField("client_id", val)}
              >
                <SelectTrigger id="process-client">
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                value={formData.value || ""}
                onChange={(e) => updateField("value", parseFloat(e.target.value))}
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
                onValueChange={(val) => updateField("class_id", val === "none" ? undefined : val)}
              >
                <SelectTrigger id="process-class">
                  <SelectValue placeholder="Selecione uma classe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhuma</SelectItem>
                  {classes?.map((c: { id: string; name: string }) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-subject">Assunto</Label>
              <Select
                value={formData.subject_id || "none"}
                onValueChange={(val) => updateField("subject_id", val === "none" ? undefined : val)}
              >
                <SelectTrigger id="process-subject">
                  <SelectValue placeholder="Selecione um assunto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {subjects?.map((s: { id: string; name: string }) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="process-responsible">Responsável</Label>
              <Select
                value={formData.responsible_user_id || "none"}
                onValueChange={(val) =>
                  updateField("responsible_user_id", val === "none" ? undefined : val)
                }
              >
                <SelectTrigger id="process-responsible">
                  <SelectValue placeholder="Selecione um responsável" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Não atribuído</SelectItem>
                  {responsibles?.map((r: ProcessResponsible) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="process-description">Descrição / observações</Label>
              <Textarea
                id="process-description"
                value={formData.description || ""}
                onChange={(e) => updateField("description", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createProcess.isPending || updateProcess.isPending}>
              {createProcess.isPending || updateProcess.isPending
                ? "Salvando..."
                : "Salvar processo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
