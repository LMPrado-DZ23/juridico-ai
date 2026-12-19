import { useState, useEffect } from "react";
import {
  useCreateWorkflowRun,
  useUpdateWorkflowRun,
  useWorkflowStages,
} from "../hooks/useWorkflow";
import { useProcesses } from "@/modules/legal-process/hooks/use-process";
import { useContracts } from "@/modules/contracts/hooks/use-contracts";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
import { WorkflowRun, WorkflowRunInput, WorkflowPriority, WorkflowStatus } from "../types";

interface WorkflowFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  run?: WorkflowRun;
}

export function WorkflowFormDialog({ open, onOpenChange, run }: WorkflowFormDialogProps) {
  const createRun = useCreateWorkflowRun();
  const updateRun = useUpdateWorkflowRun();
  const { data: stages } = useWorkflowStages();
  const { data: processes } = useProcesses();
  const { data: contracts } = useContracts();

  const [formData, setFormData] = useState<WorkflowRunInput>({
    status: "active" as WorkflowStatus,
    priority: "medium" as WorkflowPriority,
  });

  useEffect(() => {
    if (open) {
      if (run) {
        setFormData({
          process_id: run.process_id || undefined,
          contract_id: run.contract_id || undefined,
          current_stage_id: run.current_stage_id,
          responsible_id: run.responsible_id || undefined,
          status: run.status,
          priority: run.priority,
          due_date: run.due_date ? new Date(run.due_date).toISOString().split("T")[0] : undefined,
        });
      } else {
        setFormData({
          status: "active" as WorkflowStatus,
          priority: "medium" as WorkflowPriority,
          current_stage_id: stages?.[0]?.id,
        });
      }
    }
  }, [open, run, stages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.current_stage_id) return;

    if (run) {
      await updateRun.mutateAsync({ id: run.id, data: formData });
    } else {
      await createRun.mutateAsync(formData);
    }
    onOpenChange(false);
  };

  const updateField = <K extends keyof WorkflowRunInput>(field: K, value: WorkflowRunInput[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{run ? "Editar Fluxo" : "Iniciar Novo Fluxo"}</DialogTitle>
          <DialogDescription>
            Gerencie o acompanhamento de processos ou contratos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Vincular Processo</Label>
            <Select
              value={formData.process_id || ""}
              onValueChange={(val) => updateField("process_id", val === "none" ? undefined : val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um processo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {processes?.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Ou Vincular Contrato</Label>
            <Select
              value={formData.contract_id || ""}
              onValueChange={(val) => updateField("contract_id", val === "none" ? undefined : val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um contrato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {contracts?.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Estágio Atual</Label>
              <Select
                value={formData.current_stage_id || ""}
                onValueChange={(val) => updateField("current_stage_id", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {stages?.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Prioridade</Label>
              <Select
                value={formData.priority}
                onValueChange={(val) => updateField("priority", val as WorkflowPriority)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="critical">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Data Limite</Label>
            <Input
              type="date"
              value={formData.due_date || ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                updateField("due_date", e.target.value)
              }
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createRun.isPending || updateRun.isPending}>
              {run ? "Atualizar" : "Iniciar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
