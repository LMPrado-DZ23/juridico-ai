import { useMemo, useRef, useState } from "react";
import {
  useProcessListPage,
  useArchiveProcess,
  useProcessResponsibles,
} from "../hooks/use-process";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Gavel, MoreHorizontal, Download } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";
import { ProcessFormDialog } from "../components/ProcessFormDialog";
import { NewCaseDialog } from "../components/NewCaseDialog";
import { cn } from "@/lib/utils";
import { Process } from "../types";
import { ApiClientError } from "@/services/api-client";
import { downloadCsv } from "@/lib/csv";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ProcessesListPage() {
  const { user, profile, loading } = useAuth();
  if (loading) return <p role="status">Carregando identidade...</p>;
  if (!user || !profile?.company_id) return <p role="alert">Acesso aos processos indisponível.</p>;
  const scope = `${user.id}:${profile.company_id}`;
  return (
    <PermissionGate
      permission="process.view"
      requireAuthenticated
      fallback={<p role="alert">Você não tem permissão para consultar casos.</p>}
    >
      <ProcessesListContent key={scope} scope={scope} />
    </PermissionGate>
  );
}

function ProcessesListContent({ scope }: { scope: string }) {
  const newCaseButton = useRef<HTMLButtonElement>(null);
  const recoveryButton = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [recovery, setRecovery] = useState<"complete" | "partial" | null>(null);
  const [selectedProcess, setSelectedProcess] = useState<Process | undefined>();
  const [assunto, setAssunto] = useState("");
  const [assuntoLabel, setAssuntoLabel] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    responsible_id: "",
    court: "",
  });

  const {
    data: page,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useProcessListPage(
    {
      search: search.trim() || undefined,
      status: filters.status && filters.status !== "all" ? filters.status : undefined,
      priority: filters.priority && filters.priority !== "all" ? filters.priority : undefined,
      responsible_id:
        filters.responsible_id && filters.responsible_id !== "all"
          ? filters.responsible_id
          : undefined,
      court: filters.court.trim() ? filters.court.trim() : undefined,
      subject: assunto && assunto !== "all" ? assunto : undefined,
    },
    scope,
  );

  // A mesma chave da lista é reutilizada quando não há filtros.
  const base = useProcessListPage({}, scope);
  const processes = page?.items;
  const { data: responsibles } = useProcessResponsibles();
  const archiveProcess = useArchiveProcess();

  const assuntos = useMemo(() => {
    const valores = (base.isError ? [] : base.data?.items || [])
      .map((p) => ({
        value: p.subject_id ?? p.subject?.id,
        label: p.subject?.name ?? p.subject_id,
      }))
      .filter(
        (assunto): assunto is { value: string; label: string } =>
          !!assunto.value && !!assunto.label,
      );
    const options = new Map(valores.map((item) => [item.value, item]));
    if (assunto && assunto !== "all" && assuntoLabel && !options.has(assunto)) {
      options.set(assunto, { value: assunto, label: assuntoLabel });
    }
    return Array.from(options.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [base.data, base.isError, assunto, assuntoLabel]);

  const processosVisiveis = useMemo(() => {
    const lista = processes || [];
    // A filtragem de assunto é feita pela API; não duplicamos regras no cliente.
    return lista;
  }, [processes]);

  const handleExport = () => {
    if (isLoading) {
      toast.warning("Aguarde o carregamento dos processos antes de exportar.");
      return;
    }
    if (isError) {
      toast.error("Não foi possível carregar os processos para exportação.");
      return;
    }
    if (isFetching || page?.total == null || page.total !== processosVisiveis.length) {
      toast.warning(
        "Exportação indisponível enquanto a lista estiver incompleta ou não verificada.",
      );
      return;
    }
    if (processosVisiveis.length === 0) {
      toast.warning("Nenhum processo para exportar.");
      return;
    }
    const headers = ["Número", "Título", "Cliente", "Status", "Tribunal", "Assunto", "Data"];
    const rows = processosVisiveis.map((p) => [
      p.process_number || "",
      p.title,
      p.client?.name || "",
      p.status,
      p.court || "",
      p.subject?.name || p.subject_id || "",
      new Date(p.created_at).toLocaleDateString("pt-BR"),
    ]);
    const started = downloadCsv(`processos_${new Date().toISOString().split("T")[0]}.csv`, [
      headers,
      ...rows,
    ]);
    if (started) toast.success("Download dos processos iniciado.");
    else toast.error("Não foi possível iniciar o download dos processos.");
  };

  const handleEdit = (process: Process) => {
    setSelectedProcess(process);
    setIsDialogOpen(true);
  };

  const handleArchive = async (id: string) => {
    if (confirm("Deseja realmente arquivar este processo?")) {
      await archiveProcess.mutateAsync(id);
    }
  };

  const handleNew = () => {
    setSelectedProcess(undefined);
    setIsDialogOpen(true);
  };

  const limparFiltros = () => {
    setSearch("");
    setAssunto("");
    setAssuntoLabel("");
    setFilters({ status: "", priority: "", responsible_id: "", court: "" });
  };

  const hasFilters = Boolean(
    search.trim() ||
    assunto ||
    filters.status ||
    filters.priority ||
    filters.responsible_id ||
    filters.court.trim(),
  );

  const getPriorityColor = (priority: string | null) => {
    switch (priority) {
      case "urgent":
      case "high":
        return "bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20";
      case "low":
        return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-blue-500/20";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Operação / processos
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Processos</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Casos autorizados da empresa e estado do piloto jurídico.
          </p>
        </div>
        <div className="flex gap-2">
          <PermissionGate permission="process.export">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={
                isLoading ||
                isFetching ||
                isError ||
                page?.total == null ||
                page.total !== processosVisiveis.length
              }
            >
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              Exportar
            </Button>
          </PermissionGate>
          <PermissionGate permission="process.create">
            <Button ref={newCaseButton} className="w-full sm:w-auto" onClick={handleNew}>
              <Gavel className="mr-2 h-4 w-4" aria-hidden="true" />
              Novo caso
            </Button>
          </PermissionGate>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Buscar por título ou número..."
            aria-label="Buscar processos por título ou número"
            className="rounded-md bg-card pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select
          value={filters.status}
          onValueChange={(val) => setFilters((prev) => ({ ...prev, status: val }))}
        >
          <SelectTrigger className="w-[150px] rounded-md" aria-label="Filtrar por status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos Status</SelectItem>
            <SelectItem value="active">Ativo</SelectItem>
            <SelectItem value="suspended">Suspenso</SelectItem>
            <SelectItem value="archived">Arquivado</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.priority}
          onValueChange={(val) => setFilters((prev) => ({ ...prev, priority: val }))}
        >
          <SelectTrigger className="w-[150px] rounded-md" aria-label="Filtrar por prioridade">
            <SelectValue placeholder="Prioridade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as prioridades</SelectItem>
            <SelectItem value="urgent">Urgente</SelectItem>
            <SelectItem value="high">Alta</SelectItem>
            <SelectItem value="medium">Média</SelectItem>
            <SelectItem value="low">Baixa</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.responsible_id}
          onValueChange={(val) => setFilters((prev) => ({ ...prev, responsible_id: val }))}
        >
          <SelectTrigger className="w-[180px] rounded-md" aria-label="Filtrar por responsável">
            <SelectValue placeholder="Responsável" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {responsibles?.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={assunto}
          onValueChange={(value) => {
            setAssuntoLabel(assuntos.find((item) => item.value === value)?.label ?? "");
            setAssunto(value);
          }}
        >
          <SelectTrigger className="w-[180px] rounded-md" aria-label="Filtrar por assunto">
            <SelectValue placeholder="Assunto" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os assuntos</SelectItem>
            {assuntos.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          placeholder="Tribunal"
          aria-label="Filtrar por tribunal"
          className="w-[160px] rounded-md bg-card"
          value={filters.court}
          onChange={(e) => setFilters((prev) => ({ ...prev, court: e.target.value }))}
        />

        <Button variant="outline" className="rounded-md" onClick={limparFiltros}>
          Limpar
        </Button>
      </div>

      {base.data &&
        !base.isError &&
        (base.data.total == null || base.data.total > base.data.items.length) && (
          <Alert role="status">
            <AlertTitle>Catálogo de assuntos parcial</AlertTitle>
            <AlertDescription>
              As opções refletem apenas os processos retornados na consulta base autorizada. Alguns
              assuntos podem não aparecer.
            </AlertDescription>
          </Alert>
        )}
      <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
        {processosVisiveis.length} processo(s) exibido(s).
        {page?.total != null && ` Total informado — ${page.total}.`}
      </p>

      {page && (page.total == null || page.total > processosVisiveis.length) && (
        <Alert role="status">
          <AlertTitle>Lista possivelmente incompleta</AlertTitle>
          <AlertDescription>
            {page.total == null
              ? "O servidor não informou o total. Exportação bloqueada."
              : "A lista foi truncada. A exportação está bloqueada para evitar um arquivo incompleto."}
          </AlertDescription>
        </Alert>
      )}
      {recovery && (
        <Alert role="status">
          <AlertTitle>Cadastro anterior sem confirmação</AlertTitle>
          <AlertDescription>
            Confira se o caso já existe antes de retomar o rascunho.
            {recovery === "partial" &&
              " A lista pode estar incompleta. Consulte também outra fonte."}
            <Button
              ref={recoveryButton}
              type="button"
              variant="outline"
              className="mt-2"
              onClick={handleNew}
            >
              Retomar rascunho
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <Alert role="status" aria-live="polite">
        <AlertTitle>Completude dos autos não é determinada nesta lista</AlertTitle>
        <AlertDescription>
          Os contadores separados de arquivos e páginas só serão exibidos quando forem devolvidos
          pelo contrato autorizado do servidor. A ausência desses contadores não declara os autos
          completos.
        </AlertDescription>
      </Alert>

      <div className="overflow-hidden rounded-lg border border-primary/10 bg-card shadow-sm">
        <div className="overflow-x-auto" tabIndex={0} aria-label="Tabela de processos">
          <Table className="min-w-[760px]">
            <caption className="sr-only">Casos autorizados da empresa</caption>
            <TableHeader className="bg-primary/5">
              <TableRow>
                <TableHead scope="col">Processo / Número</TableHead>
                <TableHead scope="col">Tribunal / Vara</TableHead>
                <TableHead scope="col">Cliente</TableHead>
                <TableHead scope="col">Responsável</TableHead>
                <TableHead scope="col">Prioridade</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead className="w-[50px]">
                  <span className="sr-only">Ações do processo</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    <p role="status">Carregando casos...</p>
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-destructive">
                    <div className="flex flex-col items-center gap-3">
                      <p role="alert">
                        {error instanceof ApiClientError && error.kind === "forbidden"
                          ? "Você não tem permissão para consultar esta lista."
                          : error instanceof ApiClientError && error.kind === "offline"
                            ? "Não foi possível conectar ao serviço. Verifique a rede e tente novamente."
                            : error instanceof ApiClientError && error.kind === "not_found"
                              ? "A API de processos ainda não está disponível neste ambiente."
                              : "Não foi possível carregar os processos. Tente novamente."}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                      >
                        {isFetching ? "Tentando novamente…" : "Tentar novamente"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : processosVisiveis.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                      <p role="status">
                        {hasFilters
                          ? "Nenhum processo corresponde aos filtros selecionados."
                          : "Nenhum processo autorizado foi encontrado."}
                      </p>
                      {hasFilters ? (
                        <Button type="button" variant="outline" onClick={limparFiltros}>
                          Limpar filtros
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                processosVisiveis.map((process) => (
                  <TableRow key={process.id} className="transition-colors hover:bg-muted/30">
                    <TableCell className="py-4">
                      <Link
                        to="/processos/$processId"
                        params={{ processId: process.id }}
                        className="block max-w-[250px] truncate font-semibold text-primary hover:underline"
                      >
                        {process.title}
                      </Link>
                      <span className="font-mono text-xs text-muted-foreground">
                        {process.process_number || "Sem número"}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">
                      <p className="font-medium">{process.court || "-"}</p>
                      <p className="max-w-[150px] truncate text-xs text-muted-foreground">
                        {process.court_branch || "-"}
                      </p>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {process.client?.name || "Não vinculado"}
                    </TableCell>
                    <TableCell className="text-sm">
                      {process.responsible?.full_name ||
                        process.responsible?.name ||
                        "Não informado"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn("capitalize", getPriorityColor(process.priority || ""))}
                      >
                        {process.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {process.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Ações do processo ${process.title}`}
                          >
                            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to="/processos/$processId" params={{ processId: process.id }}>
                              Acessar Detalhes
                            </Link>
                          </DropdownMenuItem>
                          <PermissionGate permission="process.edit">
                            <DropdownMenuItem onClick={() => handleEdit(process)}>
                              Editar
                            </DropdownMenuItem>
                          </PermissionGate>
                          <PermissionGate permission="process.delete">
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleArchive(process.id)}
                            >
                              Arquivar
                            </DropdownMenuItem>
                          </PermissionGate>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {isDialogOpen && selectedProcess ? (
        <PermissionGate permission="process.edit" requireAuthenticated>
          <ProcessFormDialog open onOpenChange={setIsDialogOpen} process={selectedProcess} />
        </PermissionGate>
      ) : null}
      <PermissionGate permission="process.create" requireAuthenticated>
        <NewCaseDialog
          open={isDialogOpen && !selectedProcess}
          onOpenChange={setIsDialogOpen}
          onReturnFocus={() => (recoveryButton.current ?? newCaseButton.current)?.focus()}
          onReset={() => setRecovery(null)}
          onReviewList={async () => {
            const result = await base.refetch();
            if (result.isError || !result.data) return "failed";
            limparFiltros();
            const status =
              result.data.total !== null && result.data.total === result.data.items.length
                ? "complete"
                : "partial";
            setRecovery(status);
            return status;
          }}
        />
      </PermissionGate>
    </div>
  );
}
