import { ProcessReconciliationNotice } from "./ProcessReconciliationNotice";
import type { ProcessConfirmedDeadlineFilter } from "@dz23/contracts";
import { ProcessDeadlineFilterNotice } from "./ProcessDeadlineFilterNotice";
import { useEffect, useMemo, useState } from "react";
import {
  useProcessIdentity,
  useProcessListPage,
  useArchiveProcess,
  useProcessResponsibles,
  useProcessSubjects,
} from "../hooks/use-process";
import { ApiClientError } from "@/services/api-client";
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
import { cn } from "@/lib/utils";
import { Process } from "../types";
import {
  isUncertainProcessMutation,
  processListMessage,
  processQueryMessage,
} from "./process-presentation";
import { downloadCsv } from "@/lib/csv";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  discardProcessListContextUnless,
  readProcessListContext,
  saveProcessListContext,
  updateProcessListContext,
} from "./process-list-context";

export function ProcessesListPage() {
  const { userId, companyId, ready } = useProcessIdentity();
  const scope = ready && userId && companyId ? `${userId}:${companyId}` : null;
  useEffect(() => discardProcessListContextUnless(scope), [scope]);
  if (!ready || !userId || !companyId) {
    return <p role="alert">Acesso aos processos indisponível. Valide sua sessão e empresa.</p>;
  }
  return <ProcessesListContent key={scope!} scope={scope!} />;
}

function ProcessesListContent({ scope }: { scope: string }) {
  const [initial] = useState(() => readProcessListContext(scope));
  const [search, setSearch] = useState(initial?.search ?? "");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [reconciliationVersion, setReconciliationVersion] = useState(0);
  const [selectedProcess, setSelectedProcess] = useState<Process | undefined>();
  const [deadline, setDeadline] = useState<ProcessConfirmedDeadlineFilter | undefined>(initial?.deadline);
  const [deadlineReset, setDeadlineReset] = useState(0);
  const [assuntoSelecionado, setAssuntoSelecionado] = useState<{ id: string; name: string } | undefined>(initial?.assunto);
  const [responsavelSelecionado, setResponsavelSelecionado] = useState<{
    id: string;
    full_name: string;
  } | undefined>(initial?.responsavel);
  const responsiblesQuery = useProcessResponsibles();
  const responsiblesAvailable =
    responsiblesQuery.isSuccess &&
    !responsiblesQuery.isError &&
    !responsiblesQuery.isLoading &&
    Array.isArray(responsiblesQuery.data);
  const responsibles = responsiblesAvailable ? responsiblesQuery.data : undefined;
  // O endpoint retorna no máximo 100 registros, sem total ou paginação.
  const responsavelRemovido = Boolean(
    responsavelSelecionado &&
    responsibles &&
    !responsiblesQuery.isFetching &&
    responsibles.length < 100 &&
    !responsibles.some((item) => item.id === responsavelSelecionado.id),
  );
  const responsavel = responsavelRemovido ? "" : (responsavelSelecionado?.id ?? "");
  const responsavelForaDoCatalogo = Boolean(
    responsavel && responsavelSelecionado && !responsibles?.some((item) => item.id === responsavel),
  );
  useEffect(() => {
    if (responsavelRemovido) setResponsavelSelecionado(undefined);
  }, [responsavelRemovido]);
  const subjects = useProcessSubjects();
  const catalogoDisponivel = subjects.isSuccess && !subjects.isError && !subjects.isLoading;
  const assuntos = catalogoDisponivel ? (subjects.data ?? []) : [];
  const selecaoRemovida =
    catalogoDisponivel &&
    Boolean(assuntoSelecionado && !assuntos.some((item) => item.id === assuntoSelecionado.id));
  const assunto = selecaoRemovida ? "" : (assuntoSelecionado?.id ?? "");
  useEffect(() => {
    if (selecaoRemovida) setAssuntoSelecionado(undefined);
  }, [selecaoRemovida]);
  const [filters, setFilters] = useState(initial?.filters ?? {
    status: "",
    priority: "",
    court: "",
  });

  useEffect(() => {
    updateProcessListContext(scope, {
      search, filters, deadline, assunto: assuntoSelecionado, responsavel: responsavelSelecionado,
    });
  }, [scope, search, filters, deadline, assuntoSelecionado, responsavelSelecionado]);

  const rememberList = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    saveProcessListContext(scope, {
      search, filters, deadline, assunto: assuntoSelecionado, responsavel: responsavelSelecionado,
    });
  };

  const {
    data: rawPage,
    isLoading,
    isError,
    isFetching,
    fetchStatus,
    error,
    refetch,
  } = useProcessListPage(
    {
      search: search.trim() || undefined,
      status: filters.status && filters.status !== "all" ? filters.status : undefined,
      priority: filters.priority && filters.priority !== "all" ? filters.priority : undefined,
      responsible_id: responsavel || undefined,
      court: filters.court.trim() ? filters.court.trim() : undefined,
      subject: assunto && assunto !== "all" ? assunto : undefined,
      deadline,
    },
    scope,
  );

  const page = isError ? undefined : rawPage;
  const [archiveNotice, setArchiveNotice] = useState("");
  const [uncertainArchives, setUncertainArchives] = useState<string[]>([]);
  const processes = page?.items;
  const archiveProcess = useArchiveProcess();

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
    if (uncertainArchives.includes(id) || !confirm("Deseja realmente arquivar este processo?"))
      return;
    setArchiveNotice("");
    try {
      await archiveProcess.mutateAsync(id);
    } catch (error) {
      if (isUncertainProcessMutation(error)) {
        setUncertainArchives((previous) => [...previous, id]);
        setArchiveNotice(
          "Resultado do arquivamento incerto. Consulte os detalhes e confirme o estado antes de repetir.",
        );
      } else {
        setArchiveNotice(
          "O arquivamento não foi autorizado ou está indisponível. Verifique a sessão e o serviço.",
        );
      }
    }
  };

  const handleNew = () => {
    setSelectedProcess(undefined);
    setIsDialogOpen(true);
  };

  const limparFiltros = () => {
    setSearch("");
    setDeadline(undefined);
    setDeadlineReset((n) => n + 1);
    setAssuntoSelecionado(undefined);
    setResponsavelSelecionado(undefined);
    setFilters({ status: "", priority: "", court: "" });
  };

  const hasFilters = Boolean(
    search.trim() ||
    deadline ||
    assunto ||
    (filters.status && filters.status !== "all") ||
    (filters.priority && filters.priority !== "all") ||
    responsavel ||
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
            <Button className="w-full sm:w-auto" onClick={handleNew}>
              <Gavel className="mr-2 h-4 w-4" aria-hidden="true" />
              Novo Processo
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
          value={responsavel}
          disabled={!responsiblesAvailable}
          onValueChange={(val) => {
            if (val === "all") {
              setResponsavelSelecionado(undefined);
              return;
            }
            const selecionado = responsibles?.find((item) => item.id === val);
            if (selecionado) setResponsavelSelecionado(selecionado);
          }}
        >
          <SelectTrigger className="w-[180px] rounded-md" aria-label="Filtrar por responsável">
            <SelectValue placeholder="Responsável">
              {responsavelSelecionado && responsavel ? responsavelSelecionado.full_name : undefined}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {responsibles?.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.full_name}
              </SelectItem>
            ))}
            {responsavelForaDoCatalogo && responsavelSelecionado && (
              <SelectItem value={responsavelSelecionado.id}>
                {responsavelSelecionado.full_name} (selecionado)
              </SelectItem>
            )}
          </SelectContent>
        </Select>

        {responsiblesQuery.isLoading ? (
          <p role="status">Carregando responsáveis.</p>
        ) : responsiblesQuery.isError ? (
          <div>
            <p role="alert">
              Catálogo de responsáveis indisponível.{" "}
              {processQueryMessage(responsiblesQuery.error, "Catálogo de responsáveis")}
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={responsiblesQuery.isFetching}
              onClick={() => void responsiblesQuery.refetch()}
            >
              {responsiblesQuery.isFetching
                ? "Tentando novamente…"
                : "Tentar novamente responsáveis"}
            </Button>
          </div>
        ) : !responsiblesAvailable ? (
          <p role="status">Catálogo de responsáveis indisponível.</p>
        ) : !responsibles?.length ? (
          <p role="status">Nenhum responsável disponível no catálogo.</p>
        ) : null}
        {responsavelForaDoCatalogo && responsavelSelecionado && (
          <div>
            <p role="status">
              Filtro de responsável ainda aplicado — {responsavelSelecionado.full_name}.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResponsavelSelecionado(undefined)}
            >
              Remover filtro de responsável
            </Button>
          </div>
        )}

        <Select
          value={assunto}
          disabled={!catalogoDisponivel}
          onValueChange={(value) => {
            if (value === "all") {
              setAssuntoSelecionado(undefined);
              return;
            }
            const selecionado = assuntos.find((item) => item.id === value);
            if (selecionado) setAssuntoSelecionado(selecionado);
          }}
        >
          <SelectTrigger className="w-[180px] rounded-md" aria-label="Filtrar por assunto">
            <SelectValue placeholder="Assunto" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os assuntos</SelectItem>
            {assuntos.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {subjects.isLoading ? (
          <p role="status">Carregando assuntos.</p>
        ) : subjects.isError ? (
          <div>
            <p role="alert">
              {subjects.error instanceof ApiClientError && subjects.error.kind === "unavailable"
                ? "Catálogo de assuntos indisponível."
                : processQueryMessage(subjects.error, "Catálogo de assuntos")}
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={subjects.isFetching}
              onClick={() => void subjects.refetch()}
            >
              {subjects.isFetching ? "Tentando novamente…" : "Tentar novamente assuntos"}
            </Button>
          </div>
        ) : !catalogoDisponivel ? (
          <p role="status">Catálogo de assuntos indisponível.</p>
        ) : assuntos.length === 0 ? (
          <p role="status">Nenhum assunto disponível no catálogo.</p>
        ) : null}
        {!catalogoDisponivel && assuntoSelecionado && (
          <div>
            <p role="status">Filtro de assunto ainda aplicado — {assuntoSelecionado.name}.</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAssuntoSelecionado(undefined)}
            >
              Remover filtro de assunto
            </Button>
          </div>
        )}

        <Input
          placeholder="Tribunal"
          aria-label="Filtrar por tribunal"
          className="w-[160px] rounded-md bg-card"
          value={filters.court}
          onChange={(e) => setFilters((prev) => ({ ...prev, court: e.target.value }))}
        />

        <ProcessDeadlineFilterNotice key={deadlineReset} value={deadline} onChange={setDeadline} />

        <Button variant="outline" className="rounded-md" onClick={limparFiltros}>
          Limpar
        </Button>
      </div>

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
      <Alert role="status" aria-live="polite">
        <AlertTitle>Completude dos autos não é determinada nesta lista</AlertTitle>
        <AlertDescription>
          Os contadores separados de arquivos e páginas só serão exibidos quando forem devolvidos
          pelo contrato autorizado do servidor. A ausência desses contadores não declara os autos
          completos.
        </AlertDescription>
      </Alert>

      {archiveNotice && <p role="alert">{archiveNotice}</p>}
      <ProcessReconciliationNotice
        onAcknowledged={() => setReconciliationVersion((version) => version + 1)}
      />
      <div className="overflow-hidden rounded-lg border border-primary/10 bg-card shadow-sm">
        <div className="overflow-x-auto" tabIndex={0} aria-label="Tabela de processos">
          <Table className="min-w-[760px]">
            <TableHeader className="bg-primary/5">
              <TableRow>
                <TableHead scope="col">Processo / Número</TableHead>
                <TableHead scope="col">Tribunal / Vara</TableHead>
                <TableHead scope="col">Cliente</TableHead>
                <TableHead scope="col">Prioridade</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead className="w-[50px]">
                  <span className="sr-only">Ações do processo</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fetchStatus === "paused" && !rawPage ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                    role="status"
                  >
                    Sem conexão com o serviço. Conecte-se à rede para carregar os processos. A
                    consulta será retomada ao reconectar.
                  </TableCell>
                </TableRow>
              ) : isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                    role="status"
                    aria-live="polite"
                  >
                    Carregando processos...
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-destructive" role="alert">
                    <div className="flex flex-col items-center gap-3">
                      <p>{processListMessage(error)}</p>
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
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                      <p>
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
                        onClick={rememberList}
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
                            <Link to="/processos/$processId" params={{ processId: process.id }} onClick={rememberList}>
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
                              disabled={uncertainArchives.includes(process.id)}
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

      <ProcessFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        process={selectedProcess}
        reconciliationVersion={reconciliationVersion}
      />
    </div>
  );
}
