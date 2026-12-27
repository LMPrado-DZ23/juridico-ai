import { ApiClientError } from "@/services/api-client";
import { ProcessReconciliationNotice } from "./ProcessReconciliationNotice";
import { useParams } from "@tanstack/react-router";
import {
  useProcess,
  useProcessEvents,
  useProcessReminders,
  useProcessParties,
  useProcessFees,
} from "../hooks/use-process";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Gavel,
  History,
  Calendar,
  Users,
  ChevronLeft,
  Scale,
  Clock,
  AlertCircle,
  Wallet,
  CheckCircle2,
  MoreVertical,
  Briefcase,
  MessageSquare,
  FolderOpen,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ProcessAgentWidget } from "@/modules/ai/agents/process/components/ProcessAgentWidget";
import { useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { AutosViewer } from "../components/AutosViewer";
import { EvidenceMatrixTab } from "../components/EvidenceMatrixTab";
import { DebateRoomTab } from "../components/DebateRoomTab";
import { InventoryTab } from "../components/InventoryTab";
import { useAuth } from "@/hooks/use-auth";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { processDetailMessage, processQueryMessage } from "./process-presentation";

function RelatedUnavailable({ resource, error }: { resource: string; error: unknown }) {
  return (
    <div className="border border-dashed p-4 text-sm text-muted-foreground" role="status">
      {error instanceof ApiClientError && error.kind === "unavailable"
        ? `${resource} indisponíveis até existir contrato FastAPI tenant-scoped. Nenhum dado foi exibido.`
        : `${resource} — ${processQueryMessage(error, "estes dados")} Nenhum dado foi exibido.`}
    </div>
  );
}

export function ProcessDetailsPage() {
  const { user, profile, loading, hasProfileError, isAuthenticated } = useAuth();
  const { processId } = useParams({ from: "/processos/$processId" });
  const {
    data: process,
    isLoading,
    isError,
    error,
    refetch: refetchProcess,
  } = useProcess(processId);
  const {
    data: events,
    isError: eventsUnavailable,
    error: eventsError,
  } = useProcessEvents(processId);
  const {
    data: reminders,
    isError: remindersUnavailable,
    error: remindersError,
  } = useProcessReminders(processId);
  const {
    data: parties,
    isError: partiesUnavailable,
    error: partiesError,
  } = useProcessParties(processId);
  const { data: fees, isError: feesUnavailable, error: feesError } = useProcessFees(processId);
  const searchParams = useSearch({ strict: false }) as Record<string, string | undefined>;
  const [aba, setAba] = useState<string>(searchParams?.aba ?? "events");

  // A aba ativa vai para a URL apenas como identificador; nenhum conteúdo sigiloso é escrito nela.
  const trocarAba = (nova: string) => {
    setAba(nova);
    const params = new URLSearchParams(window.location.search);
    params.set("aba", nova);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  };

  type ProcessTask = {
    id: string;
    status: string;
    title: string;
    priority: string;
    due_date?: string | null;
    assigned?: { full_name?: string | null } | null;
  };
  const processTasks = undefined as ProcessTask[] | undefined;
  const tasksUnavailable: boolean = true;
  const annotations: Array<{
    id: string;
    description: string;
    created_at: string;
    user?: { full_name?: string | null } | null;
  }> = [];
  const annotationsUnavailable: boolean = true;
  const [newNote, setNewNote] = useState("");
  const [newTask, setNewTask] = useState({ title: "", priority: "medium", due_date: "" });

  const handleSaveAnnotation = () => {
    toast.info("Anotações aguardam o contrato de escrita da API. Nenhum dado foi salvo.");
  };

  const handleCreateTask = () => {
    toast.info("Tarefas aguardam o contrato de escrita da API. Nenhum dado foi salvo.");
  };

  if (loading) return <p role="status">Validando sessão...</p>;
  if (
    !isAuthenticated ||
    hasProfileError ||
    !user?.id ||
    !profile?.company_id ||
    profile.id !== user.id
  ) {
    return (
      <p role="alert">
        Sua sessão ou empresa está indisponível. Entre novamente para consultar o processo.
      </p>
    );
  }
  if (isLoading) {
    return (
      <div
        className="p-8 italic text-muted-foreground text-center"
        role="status"
        aria-live="polite"
      >
        Carregando processo...
      </div>
    );
  }
  if (isError) {
    const message = processDetailMessage(error);
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-8 text-center" role="alert">
        <AlertCircle className="mx-auto h-10 w-10 text-destructive" aria-hidden="true" />
        <h1 className="text-xl font-semibold">Detalhes indisponíveis</h1>
        <p className="text-muted-foreground">{message}</p>
        <div className="flex justify-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/processos">Voltar para casos</Link>
          </Button>
          <Button onClick={() => void refetchProcess()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }
  if (!process) {
    return (
      <div className="p-8 text-center" role="status" aria-live="polite">
        Processo não encontrado.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ProcessReconciliationNotice />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild className="h-10 w-10 rounded-md">
            <Link to="/processos" aria-label="Voltar para processos">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              Caso / detalhes
            </p>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-3xl font-semibold tracking-tight">{process.title}</h1>
              <Badge variant="secondary" className="capitalize">
                {process.status}
              </Badge>
            </div>
            <p className="text-muted-foreground font-mono text-sm">
              {process.process_number || "Número não informado"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="rounded-md"
            disabled
            title="Ação aguardando contrato do backend"
          >
            Documentos
          </Button>
          <Button className="rounded-md" disabled title="Ação aguardando contrato do backend">
            Nova Movimentação
          </Button>
        </div>
      </div>

      <Card className="lg:hidden" aria-label="Resumo do processo">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Resumo do processo</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-muted-foreground">Tribunal / Vara</span>
            <p className="font-medium">{process.court || "Não informado"}</p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Cliente</span>
            <p className="font-medium">{process.client?.name || "Não vinculado"}</p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Responsável</span>
            <p className="font-medium">{process.responsible?.full_name || "Não atribuído"}</p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Valor da causa</span>
            <p className="font-medium">
              {process.value !== null && process.value !== undefined
                ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
                    process.value,
                  )
                : "Não informado"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <AutosViewer processId={processId} />
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Scale className="h-3 w-3" /> Tribunal / Vara
                </p>
                <p className="text-sm font-medium">{process.court || "Não informado"}</p>
                <p className="text-xs text-muted-foreground">{process.court_branch || "-"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Briefcase className="h-3 w-3" /> Classe / Assunto
                </p>
                <p className="text-sm font-medium">{process.class?.name || "Não informada"}</p>
                <p className="text-xs text-muted-foreground">{process.subject?.name || "-"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" /> Cliente
                </p>
                {process.client_id && process.client?.name ? (
                  <Link
                    to="/crm/$clientId"
                    params={{ clientId: process.client_id }}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {process.client.name}
                  </Link>
                ) : (
                  <p className="text-sm font-medium text-muted-foreground">Não vinculado</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Responsável
                </p>
                <p className="text-sm font-medium">
                  {process.responsible?.full_name || "Não atribuído"}
                </p>
              </div>
              <div className="space-y-1 pt-2 border-t">
                <p className="text-xs text-muted-foreground">Valor da Causa</p>
                <p className="text-lg font-bold text-primary">
                  {process.value !== null && process.value !== undefined
                    ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
                        process.value,
                      )
                    : "Não informado"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2 flex flex-row items-center justify-between bg-muted/20 border-b">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Partes
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                disabled
                title="Ações das partes aguardam contrato do backend"
                aria-label="Ações das partes indisponíveis"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {partiesUnavailable ? (
                <RelatedUnavailable resource="Partes" error={partiesError} />
              ) : parties?.length === 0 ? (
                <p className="text-xs text-muted-foreground italic text-center py-4">
                  Nenhuma parte cadastrada.
                </p>
              ) : (
                parties?.map((party) => (
                  <div key={party.id} className="flex flex-col space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold truncate max-w-[120px]">{party.name}</span>
                      <Badge variant="outline" className="text-[10px] py-0 px-1 capitalize">
                        {party.type}
                      </Badge>
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">
                      {party.role}
                    </span>
                  </div>
                ))
              )}
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-full rounded-md text-xs"
                disabled
                title="Gerenciamento de partes aguarda contrato do backend"
              >
                Gerenciar Partes
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <ProcessAgentWidget processId={processId} />
          <Tabs value={aba} onValueChange={trocarAba} className="w-full">
            <TabsList
              aria-label="Seções do processo"
              className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-8 mb-6 overflow-x-auto"
            >
              {[
                { id: "events", label: "Movimentações", icon: History },
                {
                  id: "reminders",
                  label: "Prazos",
                  icon: AlertCircle,
                  count: remindersUnavailable ? undefined : reminders?.length,
                },
                { id: "fees", label: "Honorários", icon: Wallet },
                { id: "tasks", label: "Tarefas", icon: CheckCircle2 },
                { id: "provas", label: "Provas", icon: Scale },
                { id: "debate", label: "Debate", icon: MessageSquare },
                { id: "inventario", label: "Inventário", icon: FolderOpen },
                {
                  id: "annotations",
                  label: "Anotações",
                  icon: MessageSquare,
                  count: annotations?.length,
                },
                { id: "history", label: "Histórico", icon: History },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-0 py-3 font-semibold transition-all"
                >
                  <tab.icon className="h-4 w-4 mr-2" />
                  {tab.label}
                  {tab.count !== undefined && (
                    <Badge
                      variant="secondary"
                      className="ml-2 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px]"
                    >
                      {tab.count}
                    </Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="events" className="mt-0">
              <div className="bg-card rounded-xl border shadow-sm p-6">
                {eventsUnavailable ? (
                  <RelatedUnavailable resource="Movimentações" error={eventsError} />
                ) : events?.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <History className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    <p>Nenhuma movimentação registrada.</p>
                  </div>
                ) : (
                  <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-muted">
                    {events?.map((event) => (
                      <div key={event.id} className="relative flex items-start gap-8 pl-1">
                        <div className="mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 border-4 border-background z-10">
                          <Gavel className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-foreground">{event.title}</h4>
                            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                              {format(new Date(event.event_date), "d 'de' MMM, yyyy", {
                                locale: ptBR,
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {event.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="reminders" className="mt-0">
              <div className="grid gap-4">
                {remindersUnavailable ? (
                  <RelatedUnavailable resource="Prazos" error={remindersError} />
                ) : reminders?.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl bg-card text-muted-foreground">
                    <Calendar className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    <p>Nenhum prazo cadastrado.</p>
                  </div>
                ) : (
                  reminders?.map((reminder) => (
                    <Card
                      key={reminder.id}
                      className="overflow-hidden border border-primary/15 shadow-sm"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/5">
                              <Calendar className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-bold text-foreground">{reminder.title}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Clock className="h-3 w-3" /> Vence em:{" "}
                                {format(new Date(reminder.due_date), "dd/MM/yyyy")}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant={reminder.status === "completed" ? "secondary" : "default"}
                            className="rounded-md"
                          >
                            {reminder.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
                <Button
                  className="w-full rounded-md border-dashed"
                  variant="outline"
                  disabled
                  title="Criação de prazos aguarda contrato do backend"
                >
                  Adicionar Prazo
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="fees" className="mt-0">
              <Card className="shadow-sm overflow-hidden">
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Vencimento</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feesUnavailable ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <RelatedUnavailable resource="Honorários" error={feesError} />
                      </TableCell>
                    </TableRow>
                  ) : fees?.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-32 text-center text-muted-foreground italic"
                      >
                        Nenhum honorário lançado.
                      </TableCell>
                    </TableRow>
                  ) : (
                    fees?.map((fee) => (
                      <TableRow key={fee.id}>
                        <TableCell className="font-medium capitalize">
                          {fee.type.replace("_", " ")}
                        </TableCell>
                        <TableCell className="font-bold text-primary">
                          {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          }).format(fee.amount)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {fee.due_date ? format(new Date(fee.due_date), "dd/MM/yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {fee.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled
                            title="Ações de honorários aguardam contrato do backend"
                            aria-label="Ações de honorários indisponíveis"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Card>
            </TabsContent>

            <TabsContent value="tasks" className="mt-0">
              <div className="space-y-4">
                <Card className="border border-border shadow-none">
                  <CardHeader className="border-b bg-muted/20 pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-primary" /> Nova Tarefa
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    {tasksUnavailable ? (
                      <div
                        className="mb-4 rounded-md border border-dashed p-3 text-sm text-muted-foreground"
                        role="status"
                      >
                        Tarefas indisponíveis até existir contrato FastAPI tenant-scoped. Nenhuma
                        tarefa foi carregada.
                      </div>
                    ) : null}
                    <div className="flex gap-3 flex-wrap">
                      <Input
                        placeholder="Título da tarefa..."
                        value={newTask.title}
                        disabled={tasksUnavailable}
                        onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
                        className="flex-1 min-w-[200px]"
                      />
                      <select
                        value={newTask.priority}
                        disabled={tasksUnavailable}
                        onChange={(e) =>
                          setNewTask((p) => ({
                            ...p,
                            priority: e.target.value as "low" | "medium" | "high",
                          }))
                        }
                        className="border rounded-md px-3 py-2 text-sm bg-background"
                      >
                        <option value="low">🟢 Baixa</option>
                        <option value="medium">🟡 Média</option>
                        <option value="high">🔴 Alta</option>
                      </select>
                      <Input
                        type="date"
                        value={newTask.due_date}
                        disabled={tasksUnavailable}
                        onChange={(e) => setNewTask((p) => ({ ...p, due_date: e.target.value }))}
                        className="w-44"
                      />
                      <Button
                        size="sm"
                        onClick={handleCreateTask}
                        disabled={tasksUnavailable || !newTask.title.trim()}
                        className="rounded-md"
                      >
                        Adicionar
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-2">
                  {tasksUnavailable ? null : !processTasks || processTasks.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground italic">
                      Nenhuma tarefa para este processo.
                    </div>
                  ) : (
                    processTasks.map((task) => (
                      <Card key={task.id} className="border border-border shadow-none">
                        <CardContent className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={task.status === "completed"}
                              onChange={() => handleCreateTask()}
                              className="h-4 w-4 rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <p
                                className={cn(
                                  "text-sm font-medium truncate",
                                  task.status === "completed"
                                    ? "line-through text-muted-foreground"
                                    : "",
                                )}
                              >
                                {task.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-[10px]">
                                  {task.priority === "high"
                                    ? "🔴 Alta"
                                    : task.priority === "medium"
                                      ? "🟡 Média"
                                      : "🟢 Baixa"}
                                </Badge>
                                {task.due_date && (
                                  <span className="text-[10px] text-muted-foreground">
                                    Prazo: {format(new Date(task.due_date), "dd/MM/yyyy")}
                                  </span>
                                )}
                                {task.assigned?.full_name && (
                                  <span className="text-[10px] text-muted-foreground">
                                    → {task.assigned.full_name}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="annotations" className="mt-0">
              <div className="space-y-4">
                {/* Card para nova anotação */}
                <Card className="border border-border shadow-none">
                  <CardHeader className="border-b bg-muted/20 pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <MessageSquare size={16} className="text-primary" />
                      Nova Anotação
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-3">
                    <Textarea
                      placeholder="Digite sua anotação, observação ou análise sobre este processo... Todos os usuários do escritório poderão visualizar."
                      value={newNote}
                      disabled={annotationsUnavailable}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-muted-foreground">
                        {annotationsUnavailable
                          ? "A escrita aguarda contrato FastAPI tenant-scoped."
                          : "Visível para todos os usuários do escritório"}
                      </p>
                      <Button
                        size="sm"
                        onClick={handleSaveAnnotation}
                        disabled={annotationsUnavailable || !newNote.trim()}
                        className="rounded-md"
                      >
                        Salvar Anotação
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Lista de anotações anteriores */}
                <div className="space-y-3">
                  {annotationsUnavailable ? (
                    <div
                      className="rounded-md border border-dashed p-4 text-sm text-muted-foreground"
                      role="status"
                    >
                      Anotações indisponíveis até existir contrato FastAPI tenant-scoped. Nenhuma
                      anotação foi carregada.
                    </div>
                  ) : annotations.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground italic">
                      Nenhuma anotação registrada.
                    </div>
                  ) : (
                    annotations.map((ann) => (
                      <Card key={ann.id} className="border border-border bg-muted/10 shadow-none">
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary border border-primary/20 shrink-0">
                              {ann.user?.full_name?.substring(0, 2).toUpperCase() || "??"}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-semibold">
                                  {ann.user?.full_name || "Usuário"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(ann.created_at), "dd/MM/yyyy 'às' HH:mm", {
                                    locale: ptBR,
                                  })}
                                </span>
                              </div>
                              <p className="text-sm text-foreground whitespace-pre-wrap">
                                {ann.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="provas" className="mt-0">
              <EvidenceMatrixTab processId={processId} />
            </TabsContent>

            <TabsContent value="debate" className="mt-0">
              <DebateRoomTab processId={processId} />
            </TabsContent>

            <TabsContent value="inventario" className="mt-0">
              <InventoryTab
                processId={processId}
                userId={!loading && !hasProfileError ? (user?.id ?? null) : null}
                companyId={!loading && !hasProfileError ? (profile?.company_id ?? null) : null}
              />
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              <div className="text-center py-12 border-2 border-dashed rounded-xl bg-card text-muted-foreground italic">
                Acesse os logs de auditoria para visualizar o histórico completo de alterações.
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
