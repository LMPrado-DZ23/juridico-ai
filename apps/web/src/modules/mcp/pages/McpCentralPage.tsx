import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plug, ShieldAlert, RefreshCw, Lock } from "lucide-react";
import { apiRequest, ApiClientError, type ApiErrorKind } from "@/services/api-client";
import {
  McpOperationFormRequestSchema,
  McpOverviewSchema,
  type McpOperationFormRequest,
  type McpOperationResponse,
  type McpOverview,
} from "../contracts/mcp";
import { executeMcpOperation, newMcpIdempotencyKey } from "../services/mcp-service";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const ENDPOINT = "/api/v1/mcp/overview";

const TOOL_DESCRIPTIONS: Record<string, string> = {
  buscar_processos: "Lista processos da empresa autenticada.",
  consultar_processo: "Dados de um processo da empresa autenticada.",
  listar_documentos: "Documentos do processo.",
  ler_pagina: "Leitura de página, com limite de páginas por chamada.",
  buscar_evidencias: "Evidências classificadas por peça.",
  consultar_matriz_provas: "Matriz alegação × prova com estados do validador.",
  buscar_legislacao: "Legislação com vigência e fonte.",
  buscar_precedentes: "Precedentes com tribunal, data e modulação.",
  validar_citacao: "Verificação determinística de existência, vigência, página e trecho.",
  consultar_debate: "Rodadas, argumentos, objeções e consumo do debate.",
  iniciar_debate: "Inicia debate permitido; o site acompanha pelo ID.",
  cancelar_debate: "Cancela debate em andamento.",
  criar_rascunho: "Cria minuta identificada como rascunho.",
  solicitar_aprovacao: "Pede revisão humana. Não aprova em nome de humano.",
};

function formatDate(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("pt-BR");
}

function stdioSnippet(baseUrl: string) {
  return JSON.stringify(
    {
      mcpServers: {
        dz23: {
          command: "python",
          args: ["-m", "dz23_mcp"],
          env: { DZ23_API_URL: baseUrl },
        },
      },
    },
    null,
    2,
  );
}

function httpSnippet(baseUrl: string) {
  return JSON.stringify({ mcpServers: { dz23: { type: "http", url: baseUrl } } }, null, 2);
}

function errorTitle(kind: ApiErrorKind | undefined) {
  switch (kind) {
    case "unauthorized":
      return "Sessão expirada";
    case "forbidden":
      return "Sem permissão para o MCP";
    case "not_found":
      return "Processo não encontrado";
    case "conflict":
      return "Conflito de estado";
    case "validation":
      return "Dados inválidos";
    case "rate_limited":
      return "Limite temporário atingido";
    case "server":
      return "Serviço MCP indisponível";
    case "invalid_response":
      return "Contrato MCP inválido";
    case "offline":
      return "MCP não acessível";
    default:
      return "Servidor MCP indisponível";
  }
}

export function McpCentralPage() {
  const [data, setData] = useState<McpOverview | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [message, setMessage] = useState("");
  const [errorKind, setErrorKind] = useState<ApiErrorKind>();
  const [operationTool, setOperationTool] = useState<"consultar_processo" | "atualizar_processo">(
    "consultar_processo",
  );
  const [caseId, setCaseId] = useState("");
  const [patchText, setPatchText] = useState('{"status":"active"}');
  const [confirmWrite, setConfirmWrite] = useState(false);
  const [operation, setOperation] = useState<McpOperationResponse | null>(null);
  const [operationState, setOperationState] = useState<"idle" | "running" | "error">("idle");
  const [operationMessage, setOperationMessage] = useState("");
  const [operationErrorKind, setOperationErrorKind] = useState<ApiErrorKind>();
  const [validationField, setValidationField] = useState<"caseId" | "patch" | null>(null);
  const [lastOperationRequest, setLastOperationRequest] = useState<McpOperationFormRequest | null>(
    null,
  );
  const operationInFlight = useRef(false);

  const load = useCallback(async () => {
    setState("loading");
    setErrorKind(undefined);
    try {
      const overview = await apiRequest(ENDPOINT, { schema: McpOverviewSchema });
      setData(overview);
      setState("ready");
    } catch (err) {
      setData(null);
      setState("unavailable");
      setErrorKind(err instanceof ApiClientError ? err.kind : "invalid_response");
      setMessage(
        err instanceof ApiClientError
          ? err.message
          : "Serviço MCP não acessível ou resposta fora do contrato.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const serverReady =
    state === "ready" && data?.configured === true && !!data?.baseUrl && data.tested === true;
  const readTools = data?.tools?.filter((tool) => tool.kind === "LEITURA") ?? [];
  const writeTools = data?.tools?.filter((tool) => tool.kind === "ESCRITA_CONTROLADA") ?? [];
  const selectedDescriptor = data?.tools?.find((tool) => tool.name === operationTool);
  const selectedToolAvailable =
    selectedDescriptor !== undefined &&
    selectedDescriptor.tenantScoped &&
    selectedDescriptor.executionMode === "OPERACIONAL" &&
    selectedDescriptor.idempotent &&
    selectedDescriptor.logsInputOutputHashes &&
    selectedDescriptor.approvalBoundary === "HUMANO_AUTENTICADO" &&
    (operationTool === "consultar_processo"
      ? selectedDescriptor.kind === "LEITURA" && selectedDescriptor.scopes.includes("casos:read")
      : selectedDescriptor.kind === "ESCRITA_CONTROLADA" &&
        selectedDescriptor.scopes.includes("casos:write"));
  const operationControlsDisabled =
    operationState === "running" || state !== "ready" || !serverReady;

  const runOperation = useCallback(
    async (request?: McpOperationFormRequest) => {
      if (operationInFlight.current) return;
      let nextRequest = request;
      setOperation(null);
      setOperationMessage("");
      setOperationErrorKind(undefined);
      setValidationField(null);
      if (
        request &&
        (!selectedToolAvailable || (request.tool === "atualizar_processo" && !confirmWrite))
      ) {
        setOperationState("error");
        setOperationErrorKind("validation");
        setOperationMessage(
          "A sessão ou a confirmação visual mudou. Preencha e confirme a operação novamente.",
        );
        setLastOperationRequest(null);
        return;
      }
      if (!nextRequest) {
        let patch: Record<string, unknown> | undefined;
        if (operationTool === "atualizar_processo") {
          try {
            const parsed = JSON.parse(patchText) as unknown;
            if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
              throw new Error("O patch precisa ser um objeto JSON.");
            }
            patch = parsed as Record<string, unknown>;
          } catch (error) {
            setOperationState("error");
            setOperationErrorKind("validation");
            setValidationField("patch");
            setOperationMessage(error instanceof Error ? error.message : "Patch JSON inválido.");
            return;
          }
        }
        const candidate = {
          tool: operationTool,
          input:
            operationTool === "consultar_processo"
              ? { kind: "consulta" as const, case_id: caseId.trim() }
              : { kind: "atualizacao" as const, case_id: caseId.trim(), patch: patch ?? {} },
          idempotencyKey: newMcpIdempotencyKey(),
        };
        const validated = McpOperationFormRequestSchema.safeParse(candidate);
        if (!validated.success) {
          setOperationState("error");
          setOperationErrorKind("validation");
          setValidationField("caseId");
          setOperationMessage("Informe um UUID de processo válido e uma atualização compatível.");
          return;
        }
        nextRequest = validated.data;
        setLastOperationRequest(nextRequest);
      }

      setOperationState("running");
      setOperationMessage("");
      setOperationErrorKind(undefined);
      operationInFlight.current = true;
      try {
        const result = await executeMcpOperation(nextRequest);
        setOperation(result);
        setOperationState("idle");
        setOperationErrorKind(undefined);
        setOperationMessage(
          result.replayed
            ? "A API devolveu o resultado idempotente da tentativa anterior. Nenhum efeito adicional foi criado."
            : "Operação concluída pela API autenticada.",
        );
      } catch (err) {
        setOperationState("error");
        setOperationErrorKind(err instanceof ApiClientError ? err.kind : "validation");
        setOperationMessage(
          err instanceof ApiClientError
            ? err.message
            : "A operação não pôde ser validada ou executada.",
        );
      } finally {
        operationInFlight.current = false;
      }
    },
    [caseId, confirmWrite, operationTool, patchText, selectedToolAvailable],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Central MCP</h1>
          <p className="text-sm text-muted-foreground">
            Conexões de agentes compatíveis com MCP, escopos autorizados e histórico.
          </p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={state === "loading"}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Recarregar
        </Button>
      </div>

      <Alert>
        <Plug className="h-4 w-4" />
        <AlertTitle>MCP operacional e tenant-scoped</AlertTitle>
        <AlertDescription>
          A IA pode executar ferramentas de leitura e operações de escrita controlada em nome do
          fluxo autorizado. Cada chamada é limitada à empresa da identidade autenticada, aos escopos
          concedidos e aos limites do contrato; o tenant não é escolhido por parâmetro enviado pela
          IA.
        </AlertDescription>
      </Alert>

      {state === "unavailable" && (
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>{errorTitle(errorKind)}</AlertTitle>
          <AlertDescription>
            Não foi possível consultar o serviço de conexões ({message}). Nenhuma conexão, URL ou
            status é exibido sem resposta real do backend.
          </AlertDescription>
        </Alert>
      )}

      <Card aria-busy={state === "loading"}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plug className="h-4 w-4" /> Estado do servidor
          </CardTitle>
          <CardDescription>
            URL e conexão só aparecem quando configuradas e testadas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Configurado:</span>
            <Badge variant={data?.configured ? "default" : "secondary"}>
              {data?.configured ? "sim" : "não"}
            </Badge>
            <span className="text-muted-foreground">Testado:</span>
            <Badge variant={serverReady ? "default" : "secondary"}>
              {serverReady ? "sim" : "não"}
            </Badge>
            <span className="text-muted-foreground">Último teste:</span>
            <span>{data?.lastTestAt ? formatDate(data.lastTestAt) : "—"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">URL:</span>
            <span>
              {serverReady
                ? data?.baseUrl
                : "não exibida — servidor não configurado ou não testado"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">Escopo de empresa:</span>
            <Badge variant="outline">identidade autenticada</Badge>
            <span className="text-xs text-muted-foreground">
              {data?.tenantSource === "IDENTIDADE_AUTENTICADA"
                ? "confirmado pelo contrato da API"
                : "aguardando resposta validada"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            A autorização é compartilhada com a API. O OAuth valida emissor, audiência, validade e
            escopos. A empresa vem da identidade autenticada em cada chamada; tentativas de escolher
            tenant por payload são ignoradas ou rejeitadas.
          </p>
        </CardContent>
      </Card>

      <Card aria-busy={operationState === "running" || state === "loading"}>
        <CardHeader>
          <CardTitle>Executar ferramenta MCP</CardTitle>
          <CardDescription>
            Esta área envia uma chamada real para a API. A empresa, a permissão e o efeito são
            determinados no servidor; nenhum tenant pode ser informado neste formulário.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium" htmlFor="mcp-tool">
              Ferramenta
              <select
                id="mcp-tool"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={operationTool}
                onChange={(event) => {
                  setOperationTool(event.target.value as typeof operationTool);
                  setOperation(null);
                  setOperationMessage("");
                  setOperationErrorKind(undefined);
                  setValidationField(null);
                  setLastOperationRequest(null);
                }}
                disabled={operationControlsDisabled}
                aria-describedby="mcp-tool-help"
              >
                <option
                  value="consultar_processo"
                  disabled={!readTools.some((tool) => tool.name === "consultar_processo")}
                >
                  Consultar processo
                </option>
                <option
                  value="atualizar_processo"
                  disabled={!writeTools.some((tool) => tool.name === "atualizar_processo")}
                >
                  Atualizar processo
                </option>
              </select>
            </label>
            <label className="space-y-2 text-sm font-medium" htmlFor="mcp-case-id">
              ID do processo
              <Input
                id="mcp-case-id"
                value={caseId}
                onChange={(event) => {
                  setCaseId(event.target.value);
                  setOperation(null);
                  setOperationMessage("");
                  setOperationErrorKind(undefined);
                  setValidationField(null);
                  setLastOperationRequest(null);
                }}
                placeholder="UUID fornecido pela API"
                autoComplete="off"
                disabled={operationControlsDisabled}
                aria-invalid={validationField === "caseId"}
                aria-describedby="mcp-case-id-help"
              />
              {validationField === "caseId" && (
                <span id="mcp-case-id-help" className="text-xs font-normal text-destructive">
                  Informe um UUID de processo válido.
                </span>
              )}
            </label>
          </div>
          <p id="mcp-tool-help" className="text-xs text-muted-foreground">
            {state === "loading"
              ? "Carregando ferramentas e permissões MCP…"
              : state !== "ready"
                ? "O registry MCP está indisponível; recarregue antes de executar."
                : !serverReady
                  ? "O servidor MCP ainda não está configurado e testado."
                  : selectedToolAvailable
                    ? "A ferramenta será revalidada pela API com a sessão atual."
                    : "Nenhuma ferramenta compatível foi concedida nesta sessão."}
          </p>
          {operationTool === "atualizar_processo" && (
            <>
              <label className="space-y-2 text-sm font-medium" htmlFor="mcp-patch">
                Campos permitidos em JSON
                <Textarea
                  id="mcp-patch"
                  value={patchText}
                  onChange={(event) => {
                    setPatchText(event.target.value);
                    setOperation(null);
                    setOperationMessage("");
                    setOperationErrorKind(undefined);
                    setValidationField(null);
                    setLastOperationRequest(null);
                  }}
                  rows={4}
                  spellCheck={false}
                  disabled={operationControlsDisabled}
                  aria-invalid={validationField === "patch"}
                  aria-describedby="mcp-patch-help"
                />
                {validationField === "patch" && (
                  <span id="mcp-patch-help" className="text-xs font-normal text-destructive">
                    Informe um objeto JSON válido com campos permitidos.
                  </span>
                )}
              </label>
              <label className="flex items-start gap-2 text-sm" htmlFor="mcp-confirm-write">
                <input
                  id="mcp-confirm-write"
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={confirmWrite}
                  onChange={(event) => {
                    setConfirmWrite(event.target.checked);
                    setLastOperationRequest(null);
                  }}
                  disabled={operationControlsDisabled}
                />
                <span>
                  Confirmo que esta é uma escrita controlada e que a autorização final será
                  reavaliada pelo servidor.
                </span>
              </label>
            </>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => void runOperation()}
              disabled={
                operationState === "running" ||
                !caseId.trim() ||
                !serverReady ||
                !selectedToolAvailable ||
                (operationTool === "atualizar_processo" && !confirmWrite)
              }
            >
              {operationState === "running" ? "Executando…" : "Executar com a sessão atual"}
            </Button>
            {operationState === "error" && lastOperationRequest && (
              <Button variant="outline" onClick={() => void runOperation(lastOperationRequest)}>
                Tentar novamente com a mesma chave
              </Button>
            )}
            {!selectedToolAvailable && state === "ready" && (
              <span className="text-sm text-muted-foreground">
                Esta ferramenta não foi concedida pelo registry da sessão atual.
              </span>
            )}
          </div>
          {operationMessage && (
            <Alert variant={operationState === "error" ? "destructive" : "default"}>
              <ShieldAlert className="h-4 w-4" />
              <AlertTitle>
                {operationState === "error"
                  ? errorTitle(operationErrorKind)
                  : "Resultado da operação"}
              </AlertTitle>
              <AlertDescription>{operationMessage}</AlertDescription>
            </Alert>
          )}
          {operation && (
            <div className="rounded-md border bg-muted/30 p-3 text-sm">
              <p>
                <span className="font-medium">Operação:</span> {operation.operation_id}
              </p>
              <p>
                <span className="font-medium">Replay:</span> {operation.replayed ? "sim" : "não"}
              </p>
              <p className="mt-2 font-medium">Resultado validado</p>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words text-xs">
                {JSON.stringify(operation.result.case, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conexões</CardTitle>
          <CardDescription>
            Cliente, escopos, expiração e revogação. Tokens nunca são exibidos nem armazenados em
            texto aberto nesta tela.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state === "loading" && (
            <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
              Carregando conexões e permissões MCP…
            </p>
          )}
          {state === "unavailable" && (
            <p className="text-sm text-muted-foreground">Indisponível.</p>
          )}
          {state === "ready" && data && data.connections.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma conexão registrada.</p>
          )}
          {state === "ready" && data && data.connections.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Escopos</TableHead>
                  <TableHead>Expiração</TableHead>
                  <TableHead>Revogada em</TableHead>
                  <TableHead>Criada em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.connections.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.client}</TableCell>
                    <TableCell className="space-x-1">
                      {c.scopes.map((s) => (
                        <Badge key={s} variant="outline">
                          {s}
                        </Badge>
                      ))}
                    </TableCell>
                    <TableCell>{c.expiresAt ? formatDate(c.expiresAt) : "sem expiração"}</TableCell>
                    <TableCell>{c.revokedAt ? formatDate(c.revokedAt) : "ativa"}</TableCell>
                    <TableCell>{formatDate(c.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Criação e revogação de conexão são feitas pelo serviço autorizado; esta tela apenas
            exibe o estado retornado.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ferramentas do contrato</CardTitle>
          <CardDescription>
            Schemas, limites, idempotência, escopo do tenant e logs com hashes de entrada e saída
            são definidos pelo servidor. A escrita controlada é operacional, não apenas
            demonstrativa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="leitura">
            <TabsList>
              <TabsTrigger value="leitura">Leitura</TabsTrigger>
              <TabsTrigger value="escrita">Escrita controlada</TabsTrigger>
            </TabsList>
            <TabsContent value="leitura" className="space-y-2 pt-3">
              {readTools.length === 0 && (
                <p className="text-sm text-muted-foreground" role="status">
                  Nenhuma ferramenta de leitura foi concedida pelo servidor nesta sessão.
                </p>
              )}
              {readTools.map((t) => (
                <div
                  key={t.name}
                  className="flex items-start justify-between gap-3 rounded-md border p-3"
                >
                  <div>
                    <p className="font-mono text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {TOOL_DESCRIPTIONS[t.name] ?? "Ferramenta descrita pelo registry MCP."}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Escopos: {t.scopes.join(", ")} · limite: {t.limits.maxItems ?? "sem itens"}{" "}
                      itens
                    </p>
                  </div>
                  <Badge variant="secondary">validada</Badge>
                </div>
              ))}
            </TabsContent>
            <TabsContent value="escrita" className="space-y-2 pt-3">
              {writeTools.length === 0 && (
                <p className="text-sm text-muted-foreground" role="status">
                  Nenhuma ferramenta de escrita controlada foi concedida pelo servidor nesta sessão.
                </p>
              )}
              {writeTools.map((t) => (
                <div
                  key={t.name}
                  className="flex items-start justify-between gap-3 rounded-md border p-3"
                >
                  <div>
                    <p className="font-mono text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {TOOL_DESCRIPTIONS[t.name] ?? "Ferramenta descrita pelo registry MCP."}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Escopos: {t.scopes.join(", ")} · idempotente: {t.idempotent ? "sim" : "não"}
                    </p>
                  </div>
                  <Badge variant="secondary">validada</Badge>
                </div>
              ))}
              <Alert>
                <Lock className="h-4 w-4" />
                <AlertTitle>Sem aprovação por agente</AlertTitle>
                <AlertDescription>
                  Não existe ferramenta de aprovação em nome de humano. A IA pode iniciar, cancelar
                  ou criar operações permitidas e solicitar revisão; a decisão final continua sendo
                  sempre humana e autenticada.
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Instruções de conexão</CardTitle>
          <CardDescription>stdio local e Streamable HTTP remoto.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!serverReady && (
            <Alert>
              <ShieldAlert className="h-4 w-4" />
              <AlertTitle>Instruções indisponíveis</AlertTitle>
              <AlertDescription>
                A URL só é exibida quando o servidor MCP está configurado e o teste real passou.
                Enquanto isso, nenhum comando de conexão é mostrado.
              </AlertDescription>
            </Alert>
          )}
          {serverReady && data?.baseUrl && (
            <>
              <div>
                <p className="mb-2 text-sm font-medium">
                  Claude Code / Claude Desktop (stdio local)
                </p>
                <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
                  {stdioSnippet(data.baseUrl)}
                </pre>
              </div>
              <Separator />
              <div>
                <p className="mb-2 text-sm font-medium">
                  Codex e outros clientes (Streamable HTTP remoto)
                </p>
                <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
                  {httpSnippet(data.baseUrl)}
                </pre>
              </div>
              <p className="text-xs text-muted-foreground">
                A autorização é a mesma da API; o cliente obtém o token pelo fluxo OAuth oficial.
                Esta tela não guarda nem exibe tokens.
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
          <CardDescription>
            Eventos de conexão, uso e revogação retornados pelo serviço.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state !== "ready" || !data || data.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum evento disponível.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quando</TableHead>
                  <TableHead>Evento</TableHead>
                  <TableHead>Detalhe</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>{formatDate(h.at)}</TableCell>
                    <TableCell className="font-medium">{h.event}</TableCell>
                    <TableCell className="text-muted-foreground">{h.detail}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
