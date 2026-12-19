import { useState, useEffect } from "react";
import { useCreateAgendaEvent, useUpdateAgendaEvent } from "../hooks/use-agenda";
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
import { useProcesses } from "@/modules/legal-process/hooks/use-process";
import { EventType, AgendaEventFormData, CalendarEvent } from "../types";

interface EventFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event?: CalendarEvent | null;
}

export function EventFormDialog({ open, onOpenChange, event }: EventFormDialogProps) {
  const createEvent = useCreateAgendaEvent();
  const updateEvent = useUpdateAgendaEvent();
  const { data: clients } = useClients();
  const { data: processes } = useProcesses();

  const [formData, setFormData] = useState<Partial<AgendaEventFormData>>({
    type: "meeting",
    start_time: "",
    end_time: "",
  });

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description || "",
        type: event.type as EventType,
        start_time: event.start_time ? new Date(event.start_time).toISOString().slice(0, 16) : "",
        end_time: event.end_time ? new Date(event.end_time).toISOString().slice(0, 16) : "",
        location: event.location || "",
        client_id: event.client_id || undefined,
        process_id: event.process_id || undefined,
      });
    } else if (open) {
      setFormData({
        type: "meeting",
        start_time: "",
        end_time: "",
        title: "",
        description: "",
        location: "",
      });
    }
  }, [event, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (event?.id) {
      await updateEvent.mutateAsync({ id: event.id, data: formData as AgendaEventFormData });
    } else {
      await createEvent.mutateAsync(formData as AgendaEventFormData);
    }
    onOpenChange(false);
  };

  const updateField = <K extends keyof AgendaEventFormData>(
    field: K,
    value: AgendaEventFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{event ? "Editar Compromisso" : "Novo Compromisso"}</DialogTitle>
          <DialogDescription>
            {event
              ? "Atualize as informações do seu agendamento."
              : "Agende audiências, reuniões ou prazos importantes."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Título</Label>
            <Input
              required
              value={formData.title || ""}
              onChange={(e) => updateField("title", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo de Evento</Label>
              <Select
                value={formData.type}
                onValueChange={(val: EventType) => updateField("type", val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hearing">Audiência</SelectItem>
                  <SelectItem value="meeting">Reunião</SelectItem>
                  <SelectItem value="deadline">Prazo Processual</SelectItem>
                  <SelectItem value="task">Tarefa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Local / Link</Label>
              <Input
                value={formData.location || ""}
                onChange={(e) => updateField("location", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Início / Vencimento</Label>
              <Input
                type="datetime-local"
                required
                value={formData.start_time || ""}
                onChange={(e) => updateField("start_time", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Fim (Opcional)</Label>
              <Input
                type="datetime-local"
                value={formData.end_time || ""}
                onChange={(e) => updateField("end_time", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Cliente</Label>
              <Select
                value={formData.client_id}
                onValueChange={(val) => updateField("client_id", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Opcional" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Processo</Label>
              <Select
                value={formData.process_id}
                onValueChange={(val) => updateField("process_id", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Opcional" />
                </SelectTrigger>
                <SelectContent>
                  {processes?.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea
              value={formData.description || ""}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createEvent.isPending || updateEvent.isPending}>
              {createEvent.isPending || updateEvent.isPending
                ? "Salvando..."
                : event
                  ? "Salvar Alterações"
                  : "Criar Evento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
