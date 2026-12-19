import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Zap } from "lucide-react";
import { useCreateAutomation } from "../hooks/useAutomations";
import { Badge } from "@/components/ui/badge";
import type { Json } from "@/integrations/supabase/types";

type DraftAction = { action_type: string; action_config: Json };

interface AutomationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TRIGGER_TYPES = [
  { id: "process_status_change", label: "Status do Processo alterado", icon: "⚖️" },
  { id: "hearing_date_reminder", label: "Lembrete de Audiência (7 dias)", icon: "📅" },
  { id: "contract_signed", label: "Contrato Assinado", icon: "✍️" },
];

const ACTION_TYPES = [
  { id: "create_task", label: "Criar Tarefa" },
  { id: "send_notification", label: "Enviar Notificação" },
  { id: "update_financial", label: "Atualizar Financeiro" },
  { id: "archive_document", label: "Arquivar Documento" },
];

export function AutomationFormDialog({ open, onOpenChange }: AutomationFormDialogProps) {
  const createAutomation = useCreateAutomation();
  const [name, setName] = useState("");
  const [triggerType, setTriggerType] = useState("");
  const [actions, setActions] = useState<DraftAction[]>([]);

  const handleAddAction = () => {
    setActions([...actions, { action_type: "", action_config: {} }]);
  };

  const handleRemoveAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const handleUpdateAction = (index: number, type: string) => {
    const newActions = [...actions];
    const action = newActions[index];
    if (!action) return;
    action.action_type = type;
    setActions(newActions);
  };

  const handleSubmit = async () => {
    if (!name || !triggerType || actions.length === 0) return;

    await createAutomation.mutateAsync({
      name,
      trigger_type: triggerType,
      actions: actions.map((a, i) => ({ ...a, sequence_order: i })),
      is_active: true,
    });

    onOpenChange(false);
    setName("");
    setTriggerType("");
    setActions([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500 fill-yellow-500" />
            Nova Automação Inteligente
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Nome da Automação</Label>
            <Input
              placeholder="Ex: Alerta de Audiência Próxima"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="p-4 bg-muted/50 rounded-xl border-2 border-dashed border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="bg-primary/10 text-primary">
                QUANDO (Gatilho)
              </Badge>
            </div>
            <Select value={triggerType} onValueChange={setTriggerType}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Selecione o que inicia a automação" />
              </SelectTrigger>
              <SelectContent>
                {TRIGGER_TYPES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    <span className="flex items-center gap-2">
                      <span>{t.icon}</span> {t.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="bg-green-500/10 text-green-600">
                ENTÃO (Ações)
              </Badge>
              <Button variant="ghost" size="sm" onClick={handleAddAction} className="h-8 gap-1">
                <Plus className="h-4 w-4" /> Adicionar Passo
              </Button>
            </div>

            {actions.length === 0 && (
              <div className="text-center py-8 border rounded-xl bg-muted/20 text-muted-foreground text-sm italic">
                Nenhuma ação configurada. Clique em "Adicionar Passo".
              </div>
            )}

            {actions.map((action, index) => (
              <div
                key={index}
                className="flex items-center gap-3 animate-in slide-in-from-left-2 duration-300"
              >
                <div className="flex-none flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <Select
                    value={action.action_type}
                    onValueChange={(val) => handleUpdateAction(index, val)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Escolha uma ação..." />
                    </SelectTrigger>
                    <SelectContent>
                      {ACTION_TYPES.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => handleRemoveAction(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name || !triggerType || actions.length === 0}
            className="gap-2"
          >
            Ativar Automação <Zap className="h-4 w-4 fill-current" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
