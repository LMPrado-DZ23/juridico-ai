import { CheckCircle2, Circle, User, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useUpdateChecklistItem } from "../hooks/useChecklists";
import { cn } from "@/lib/utils";

interface ChecklistItem {
  id: string;
  title: string;
  description?: string | null;
  status: "completed" | "pending" | string;
  sequence_order: number;
  is_mandatory?: boolean;
  responsible_id?: string | null;
  requires_approval?: boolean;
  is_approved?: boolean;
}

interface Checklist {
  title: string;
  items?: ChecklistItem[];
}

interface ChecklistViewProps {
  checklist: Checklist;
}

export function ChecklistView({ checklist }: ChecklistViewProps) {
  const updateItem = useUpdateChecklistItem();

  const handleToggle = (item: ChecklistItem) => {
    const newStatus = item.status === "completed" ? "pending" : "completed";
    updateItem.mutate({ id: item.id, status: newStatus });
  };

  const completedCount = checklist.items?.filter((i) => i.status === "completed").length || 0;
  const totalCount = checklist.items?.length || 0;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Card className="shadow-none border-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {checklist.title}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-[10px] uppercase font-bold">
                {progress}% Concluído
              </Badge>
              <span className="text-xs text-muted-foreground">
                {completedCount} de {totalCount} tarefas
              </span>
            </div>
          </div>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardHeader>
      <CardContent className="px-0 pt-4">
        <div className="space-y-2">
          {checklist.items
            ?.sort((a, b) => a.sequence_order - b.sequence_order)
            .map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-lg border group transition-all",
                  item.status === "completed"
                    ? "bg-muted/30 border-transparent"
                    : "bg-card hover:border-primary/50",
                )}
              >
                <button onClick={() => handleToggle(item)} className="mt-0.5 flex-none">
                  {item.status === "completed" ? (
                    <CheckCircle2 className="h-5 w-5 text-primary fill-primary/10" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4
                      className={cn(
                        "text-sm font-medium leading-none",
                        item.status === "completed" && "text-muted-foreground line-through",
                      )}
                    >
                      {item.title}
                    </h4>
                    {item.is_mandatory && (
                      <Badge
                        variant="outline"
                        className="text-[9px] h-4 border-red-200 text-red-500 bg-red-50"
                      >
                        Obrigatório
                      </Badge>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-2">
                    {item.responsible_id && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <User className="h-3 w-3" />
                        Responsável
                      </div>
                    )}
                    {item.requires_approval && (
                      <div
                        className={cn(
                          "flex items-center gap-1 text-[10px]",
                          item.is_approved ? "text-green-600" : "text-orange-500",
                        )}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {item.is_approved ? "Aprovado" : "Aguardando Aprovação"}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
