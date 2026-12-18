import { useState } from "react";
import { 
  LayoutGrid, 
  List, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Clock, 
  ChevronRight,
  User,
  Gavel,
  FileText,
  Zap,
  Play,
  Settings,
  Trash2,
  CheckSquare
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAutomations, useDeleteAutomation } from "../hooks/useAutomations";
import { useChecklistTemplates, useChecklists, useCreateChecklistFromTemplate } from "../hooks/useChecklists";
import { AutomationFormDialog } from "../components/AutomationFormDialog";
import { ChecklistView } from "../components/ChecklistView";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkflowStages, useWorkflowRuns, useUpdateRunStage, useDeleteWorkflowRun } from "../hooks/useWorkflow";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { WorkflowFormDialog } from "../components/WorkflowFormDialog";
import { WorkflowRun } from "../types";

export default function WorkflowPage() {
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAutomationDialogOpen, setIsAutomationDialogOpen] = useState(false);
  const [selectedRun, setSelectedRun] = useState<WorkflowRun | undefined>();
  const { data: stages, isLoading: loadingStages } = useWorkflowStages();
  const { data: runs, isLoading: loadingRuns } = useWorkflowRuns();
  const { data: automations, isLoading: loadingAutomations } = useAutomations();
  const { data: templates } = useChecklistTemplates();
  const { data: activeChecklists, isLoading: loadingChecklists } = useChecklists();
  const updateStage = useUpdateRunStage();
  const deleteRun = useDeleteWorkflowRun();
  const deleteAutomation = useDeleteAutomation();
  const createFromTemplate = useCreateChecklistFromTemplate();

  const handleEdit = (run: WorkflowRun) => {
    setSelectedRun(run);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente excluir este fluxo?")) {
      await deleteRun.mutateAsync(id);
    }
  };

  const handleNew = () => {
    setSelectedRun(undefined);
    setIsDialogOpen(true);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent, stageId: string) => {
    const runId = e.dataTransfer.getData("runId");
    if (runId) {
      updateStage.mutate({ runId, stageId });
    }
  };

  const onDragStart = (e: React.DragEvent, runId: string) => {
    e.dataTransfer.setData("runId", runId);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Workflow & Automação</h1>
          <p className="text-muted-foreground">Gerencie fluxos de trabalho e automatize tarefas repetitivas.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-muted p-1 rounded-lg flex gap-1">
            <Button 
              variant={view === 'kanban' ? 'secondary' : 'ghost'} 

              size="sm" 
              className={cn("h-8 px-3 rounded-md", view === 'kanban' && "bg-background shadow-sm")}
              onClick={() => setView('kanban')}
            >
              <LayoutGrid className="h-4 w-4 mr-2" />
              Kanban
            </Button>
            <Button 
              variant={view === 'list' ? 'secondary' : 'ghost'} 

              size="sm" 
              className={cn("h-8 px-3 rounded-md", view === 'list' && "bg-background shadow-sm")}
              onClick={() => setView('list')}
            >
              <List className="h-4 w-4 mr-2" />
              Lista
            </Button>
          </div>
          <Button variant="outline" className="rounded-full gap-2" onClick={() => setIsAutomationDialogOpen(true)}>
            <Zap className="h-4 w-4" />
            Automações
          </Button>
          <Button className="rounded-full gap-2" onClick={handleNew}>
            <Plus className="h-4 w-4" />
            Novo Fluxo
          </Button>
        </div>
      </div>

      <Tabs defaultValue="workflow" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="workflow">Fluxos de Trabalho</TabsTrigger>
          <TabsTrigger value="automations">Central de Automação</TabsTrigger>
          <TabsTrigger value="checklists">Checklists Jurídicos</TabsTrigger>
        </TabsList>

        <TabsContent value="workflow" className="space-y-6">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar por processo, contrato ou responsável..." className="pl-10 rounded-full" />
            </div>
            <Button variant="outline" className="rounded-full gap-2">
              <Filter className="h-4 w-4" />
              Filtros
            </Button>
          </div>

      {view === 'kanban' ? (
        <div className="flex gap-6 overflow-x-auto pb-6 h-[calc(100vh-16rem)] min-h-[500px]">
          {loadingStages ? (
            Array(4).fill(0).map((_, i) => <div key={i} className="w-80 h-full bg-muted/50 rounded-xl animate-pulse shrink-0" />)
          ) : stages?.map((stage) => (
            <div 
              key={stage.id} 
              className="w-80 flex flex-col gap-4 shrink-0"
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, stage.id)}
            >
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: stage.color || undefined }} />
                    <h3 className="font-bold text-sm uppercase tracking-wider">{stage.name}</h3>
                    <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                      {runs?.filter(r => r.current_stage_id === stage.id).length || 0}
                    </Badge>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={handleNew}>Novo Fluxo</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

              <ScrollArea className="flex-1 bg-muted/30 rounded-xl border border-dashed p-3">
                <div className="space-y-3 pb-4">
                  {runs?.filter(r => r.current_stage_id === stage.id).map((run) => (
                    <Card 
                      key={run.id} 
                      className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group border-none shadow-sm"
                      draggable
                      onDragStart={(e) => onDragStart(e, run.id)}
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "text-[9px] uppercase font-bold",
                              run.priority === 'critical' ? "border-red-200 text-red-600 bg-red-50" :
                              run.priority === 'high' ? "border-orange-200 text-orange-600 bg-orange-50" :
                              "border-blue-200 text-blue-600 bg-blue-50"
                            )}
                          >
                            {run.priority}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                                <MoreHorizontal className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleEdit(run)}>Editar</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(run.id)}>Excluir</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <div className="space-y-1">
                          <h4 className="text-sm font-bold leading-tight line-clamp-2">
                            {run.process?.title || run.contract?.title}
                          </h4>
                          <p className="text-[10px] text-muted-foreground font-mono">
                            {run.process?.process_number || '#DOC-V1'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t">
                          <div className="flex -space-x-2">
                            <div className="h-6 w-6 rounded-full border-2 border-background bg-primary/10 flex items-center justify-center">
                              <User className="h-3 w-3 text-primary" />
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                            {run.due_date && (
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {format(new Date(run.due_date), 'dd/MM')}
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          ))}
        </div>
      ) : (
        <Card className="rounded-xl border shadow-sm overflow-hidden">
          <div className="p-6">
            <h3 className="font-bold mb-4">Todos os Fluxos Ativos</h3>
            <div className="space-y-2">
              {loadingRuns ? (
                Array(5).fill(0).map((_, i) => <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />)
              ) : runs?.map((run) => (
                <div key={run.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent cursor-pointer group transition-colors" onClick={() => handleEdit(run)}>
                  <div className="flex items-center gap-4 flex-1">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      {run.process ? <Gavel className="h-5 w-5 text-primary" /> : <FileText className="h-5 w-5 text-primary" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{run.process?.title || run.contract?.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <Badge variant="outline" className="text-[10px] h-5" style={{ borderColor: run.stage?.color, color: run.stage?.color }}>
                          {run.stage?.name}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <User className="h-3 w-3" /> {run.responsible?.full_name || 'Não atribuído'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Prioridade</p>
                      <p className={cn("text-xs font-bold capitalize", run.priority === 'critical' && "text-red-500")}>{run.priority}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
        </TabsContent>

        <TabsContent value="automations">
          <Card className="rounded-xl border shadow-sm">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold">Minhas Automações</h3>
                  <p className="text-sm text-muted-foreground">Regras ativas que executam tarefas automaticamente.</p>
                </div>
                <Button onClick={() => setIsAutomationDialogOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" /> Nova Regra
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loadingAutomations ? (
                  Array(3).fill(0).map((_, i) => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)
                ) : automations?.length === 0 ? (
                  <div className="col-span-full py-12 text-center bg-muted/20 border-2 border-dashed rounded-xl">
                    <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <p className="text-muted-foreground">Nenhuma automação configurada ainda.</p>
                    <Button variant="link" onClick={() => setIsAutomationDialogOpen(true)}>Criar minha primeira regra</Button>
                  </div>
                ) : automations?.map((auto) => (
                  <Card key={auto.id} className="relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Zap className="h-5 w-5 text-primary fill-primary" />
                        </div>
                        <Badge variant={auto.is_active ? "default" : "secondary"}>
                          {auto.is_active ? "Ativa" : "Inativa"}
                        </Badge>
                      </div>
                      
                      <h4 className="font-bold text-base mb-1">{auto.name}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
                        Iniciado por: <span className="text-foreground font-medium">{auto.trigger_type.replace(/_/g, ' ')}</span>
                      </p>

                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex -space-x-1">
                          {auto.actions?.map((_, i) => (
                            <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-bold">
                              {i + 1}
                            </div>
                          ))}
                        </div>
                        <span className="text-[10px] text-muted-foreground">{auto.actions?.length} passos configurados</span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteAutomation.mutate(auto.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button variant="outline" size="sm" className="h-8 gap-1">
                          <Play className="h-3 w-3" /> Testar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="checklists">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold">Modelos (Templates)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {templates?.map((template: any) => (
                    <div key={template.id} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                      <p className="text-sm font-bold mb-1">{template.name}</p>
                      <Badge variant="outline" className="text-[10px] mb-3">{template.category}</Badge>
                      <Button 
                        size="sm" 
                        variant="secondary" 
                        className="w-full h-7 text-xs gap-1"
                        onClick={() => createFromTemplate.mutate({ templateId: template.id, title: template.name })}
                      >
                        <Plus className="h-3 w-3" /> Usar Modelo
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full border-dashed gap-2">
                    <Plus className="h-4 w-4" /> Novo Template
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loadingChecklists ? (
                  Array(2).fill(0).map((_, i) => <div key={i} className="h-64 bg-muted animate-pulse rounded-xl" />)
                ) : activeChecklists?.length === 0 ? (
                  <div className="col-span-full py-12 text-center bg-muted/20 border-2 border-dashed rounded-xl">
                    <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <p className="text-muted-foreground">Nenhum checklist ativo.</p>
                  </div>
                ) : activeChecklists?.map((checklist: any) => (
                  <Card key={checklist.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <ChecklistView checklist={checklist} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <WorkflowFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        run={selectedRun}
      />
      <AutomationFormDialog 
        open={isAutomationDialogOpen} 
        onOpenChange={setIsAutomationDialogOpen}
      />
    </div>
  );
}
