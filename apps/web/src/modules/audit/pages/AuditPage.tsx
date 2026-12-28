import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Lock, RefreshCw, ShieldCheck, WifiOff } from "lucide-react";
import { z } from "zod";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useAuth } from "@/hooks/use-auth";
import {
  AuditExportResponseSchema,
  AuditTrailResponseSchema,
  IntegrityEvidenceSchema,
  IsolationStatusSchema,
  KeyStatusesSchema,
  PrivacyRecordSchema,
  SubjectRequestsResponseSchema,
} from "@/modules/audit/contracts/audit";

type Load<T> =
  { status: "loading" } | { status: "unavailable"; reason: string } | { status: "ready"; data: T };

interface AuditEvent {
  id: string;
  occurred_at: string;
  actor: string;
  action: string;
  resource: string;
  authorized_version: string | null;
  hash: string | null;
  previous_hash: string | null;
  signed: boolean;
  anchored: boolean;
}

interface AuditTrailResponse {
  events: AuditEvent[];
  total: number;
  page: number;
}

interface IntegrityEvidence {
  chain_status: string;
  last_verified_at: string | null;
  signing: string;
  worm_copy: string;
  external_anchor: string;
  last_anchor_at: string | null;
  audit_key_preserved: boolean;
  append_only: boolean;
}

interface SubjectRequest {
  id: string;
  type: "acesso" | "correcao" | "eliminacao";
  status: string;
  protocol: string | null;
  created_at: string;
  updated_at: string | null;
  under_retention: boolean;
  legal_hold: boolean;
  retention_reason: string | null;
}

interface SubjectRequestsResponse {
  requests: SubjectRequest[];
}

interface PrivacyRecord {
  finalidade: string | null;
  bases_legais: string[];
  bases_legais_status: string | null;
  controlador: string | null;
  operador: string | null;
  suboperadores: string[];
  transferencia_internacional: string | null;
  dpa: string | null;
  ropa: string | null;
  ripd: string | null;
}

interface KeyStatus {
  id: string;
  label: string;
  scope: string;
  status: string;
}

interface IsolationStatus {
  layers: { name: string; status: string }[];
  tenant_source: string;
}

const AUDIT_CONTRACT_AVAILABLE = false;
const AUDIT_UNAVAILABLE_REASON =
  "O contrato FastAPI tenant-scoped de auditoria e privacidade ainda não foi homologado. Nenhuma consulta ou exportação foi iniciada.";

async function getJson<T>(path: string, schema: z.ZodType<T>): Promise<Load<T>> {
  try {
    return { status: "ready", data: await apiRequest(path, { schema }) };
  } catch (error) {
    return {
      status: "unavailable",
      reason:
        error instanceof ApiClientError
          ? error.message
          : "Serviço de auditoria não acessível neste ambiente.",
    };
  }
}

function Unavailable({ reason }: { reason: string }) {
  return (
    <Alert>
      <Lock className="h-4 w-4" />
      <AlertTitle>Indisponível</AlertTitle>
      <AlertDescription>{reason}</AlertDescription>
    </Alert>
  );
}

function dateTime(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("pt-BR");
}

function shortHash(value: string | null): string {
  if (!value) return "não informado";
  return value.length > 16 ? `${value.slice(0, 10)}…${value.slice(-6)}` : value;
}

export function AuditPage() {
  const { profile } = useAuth();
  return <AuditContent key={profile?.company_id ?? "sem-empresa"} />;
}

function AuditContent() {
  const online = useOnlineStatus();
  const { permissions } = useAuth();
  const canReadTrail = permissions.includes("auditoria:read");
  const [page, setPage] = useState(1);
  const [filters, setFilterValues] = useState({ ator: "", acao: "", recurso: "", de: "", ate: "" });
  const requestVersion = useRef(0);
  const setFilters = (value: typeof filters) => {
    setPage(1);
    setFilterValues(value);
  };
  const [trail, setTrail] = useState<Load<AuditTrailResponse>>({
    status: "unavailable",
    reason: AUDIT_UNAVAILABLE_REASON,
  });
  const [integrity, setIntegrity] = useState<Load<IntegrityEvidence>>({
    status: "unavailable",
    reason: AUDIT_UNAVAILABLE_REASON,
  });
  const [requests, setRequests] = useState<Load<SubjectRequestsResponse>>({
    status: "unavailable",
    reason: AUDIT_UNAVAILABLE_REASON,
  });
  const [privacy, setPrivacy] = useState<Load<PrivacyRecord>>({
    status: "unavailable",
    reason: AUDIT_UNAVAILABLE_REASON,
  });
  const [keys, setKeys] = useState<Load<KeyStatus[]>>({
    status: "unavailable",
    reason: AUDIT_UNAVAILABLE_REASON,
  });
  const [isolation, setIsolation] = useState<Load<IsolationStatus>>({
    status: "unavailable",
    reason: AUDIT_UNAVAILABLE_REASON,
  });

  const [exportReason, setExportReason] = useState("");
  const [exportState, setExportState] = useState<{
    status: "idle" | "sending" | "done";
    message: string;
  }>({
    status: "idle",
    message: "",
  });

  const loadTrail = useCallback(async () => {
    const version = ++requestVersion.current;
    if (!canReadTrail) {
      setTrail({ status: "unavailable", reason: "Permissão de leitura da trilha necessária." });
      return;
    }
    setTrail({ status: "loading" });
    if (!online) {
      setTrail({
        status: "unavailable",
        reason: "Sem conexão. A trilha não é consultada offline.",
      });
      return;
    }
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (filters.ator) params.set("ator", filters.ator);
    if (filters.acao) params.set("acao", filters.acao);
    if (filters.recurso) params.set("recurso", filters.recurso);
    if (filters.de) params.set("de", filters.de);
    if (filters.ate) params.set("ate", filters.ate);
    const query = params.toString();
    const result = await getJson<AuditTrailResponse>(
      `/api/v1/auditoria/trilha?${query}`,
      AuditTrailResponseSchema,
    );
    if (version === requestVersion.current) setTrail(result);
  }, [canReadTrail, filters, online, page]);

  useEffect(() => {
    void loadTrail();
    return () => {
      requestVersion.current += 1;
    };
  }, [loadTrail]);

  useEffect(() => {
    if (!AUDIT_CONTRACT_AVAILABLE) return;
    if (!online) {
      setIntegrity({
        status: "unavailable",
        reason: "Sem conexão. Integridade não consultada offline.",
      });
      setRequests({
        status: "unavailable",
        reason: "Sem conexão. Solicitações não consultadas offline.",
      });
      setPrivacy({
        status: "unavailable",
        reason: "Sem conexão. Registro não consultado offline.",
      });
      setKeys({ status: "unavailable", reason: "Sem conexão. Chaves não consultadas offline." });
      setIsolation({
        status: "unavailable",
        reason: "Sem conexão. Isolamento não consultado offline.",
      });
      return;
    }
    void (async () => {
      setIntegrity(
        await getJson<IntegrityEvidence>("/api/v1/auditoria/integridade", IntegrityEvidenceSchema),
      );
      setRequests(
        await getJson<SubjectRequestsResponse>(
          "/api/v1/privacidade/solicitacoes",
          SubjectRequestsResponseSchema,
        ),
      );
      setPrivacy(await getJson<PrivacyRecord>("/api/v1/privacidade/registro", PrivacyRecordSchema));
      setKeys(await getJson<KeyStatus[]>("/api/v1/privacidade/chaves", KeyStatusesSchema));
      setIsolation(
        await getJson<IsolationStatus>("/api/v1/privacidade/isolamento", IsolationStatusSchema),
      );
    })();
  }, [online]);

  const handleExport = async () => {
    if (!AUDIT_CONTRACT_AVAILABLE) {
      setExportState({ status: "done", message: AUDIT_UNAVAILABLE_REASON });
      return;
    }
    if (!online) {
      setExportState({
        status: "done",
        message: "Sem conexão. Nenhuma solicitação de exportação foi iniciada.",
      });
      return;
    }
    if (exportReason.trim().length < 10) {
      setExportState({
        status: "done",
        message: "Informe a justificativa da exportação (mínimo 10 caracteres).",
      });
      return;
    }
    setExportState({ status: "sending", message: "" });
    try {
      const result = await apiRequest("/api/v1/auditoria/exportacao", {
        method: "POST",
        headers: { "Idempotency-Key": crypto.randomUUID() },
        body: { justificativa: exportReason.trim(), filtros: filters },
        schema: AuditExportResponseSchema,
      });
      setExportState({
        status: "done",
        message: result.message ?? "Solicitação de exportação recebida pelo serviço autorizado.",
      });
    } catch (error) {
      setExportState({
        status: "done",
        message:
          error instanceof ApiClientError
            ? error.message
            : "Serviço de exportação não acessível neste ambiente.",
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-6 sm:px-6 lg:py-8">
      <header className="flex flex-col gap-5 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Controles / Governança
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
            Auditoria e privacidade
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Registro de integridade, solicitações de titulares e isolamento do ambiente. A trilha é
            somente leitura: administradores não podem reescrever, editar ou apagar eventos.
          </p>
        </div>
        <div
          className="flex items-center gap-2 text-xs text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          {online ? (
            <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
          )}
          {online ? "Conexão disponível" : "Sem conexão · leitura remota pausada"}
        </div>
      </header>

      <Tabs defaultValue="trilha" className="space-y-4">
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger
            value="trilha"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Trilha
          </TabsTrigger>
          <TabsTrigger
            value="integridade"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Integridade
          </TabsTrigger>
          <TabsTrigger
            value="solicitacoes"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Solicitações
          </TabsTrigger>
          <TabsTrigger
            value="privacidade"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Registro de privacidade
          </TabsTrigger>
          <TabsTrigger
            value="isolamento"
            className="rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Chaves e isolamento
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trilha" className="space-y-4">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
              <CardDescription>
                A empresa da consulta vem da identidade autenticada, nunca de parâmetro enviado.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-5">
              <div className="space-y-1">
                <Label htmlFor="ator">Ator</Label>
                <Input
                  id="ator"
                  value={filters.ator}
                  onChange={(e) => setFilters({ ...filters, ator: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="acao">Ação</Label>
                <Input
                  id="acao"
                  value={filters.acao}
                  onChange={(e) => setFilters({ ...filters, acao: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="recurso">Recurso</Label>
                <Input
                  id="recurso"
                  value={filters.recurso}
                  onChange={(e) => setFilters({ ...filters, recurso: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="de">De</Label>
                <Input
                  id="de"
                  type="date"
                  value={filters.de}
                  onChange={(e) => setFilters({ ...filters, de: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ate">Até</Label>
                <Input
                  id="ate"
                  type="date"
                  value={filters.ate}
                  onChange={(e) => setFilters({ ...filters, ate: e.target.value })}
                />
              </div>
              <div className="md:col-span-5">
                <Button onClick={() => void loadTrail()} variant="outline" disabled={!canReadTrail}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Consultar trilha
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Eventos</CardTitle>
              <CardDescription>
                Cada linha mostra a versão autorizada e o encadeamento de hashes. Não há edição
                disponível.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trail.status === "loading" && (
                <p className="text-sm text-muted-foreground">Consultando trilha…</p>
              )}
              {trail.status === "unavailable" && <Unavailable reason={trail.reason} />}
              {trail.status === "ready" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Horário</TableHead>
                      <TableHead>Ator</TableHead>
                      <TableHead>Ação</TableHead>
                      <TableHead>Recurso</TableHead>
                      <TableHead>Versão autorizada</TableHead>
                      <TableHead>Hash</TableHead>
                      <TableHead>Verificação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trail.data.events.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-sm text-muted-foreground">
                          Nenhum evento para os filtros informados.
                        </TableCell>
                      </TableRow>
                    )}
                    {trail.data.events.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>{dateTime(event.occurred_at)}</TableCell>
                        <TableCell>{event.actor}</TableCell>
                        <TableCell>{event.action}</TableCell>
                        <TableCell>{event.resource}</TableCell>
                        <TableCell>
                          {event.authorized_version ? (
                            <Badge variant="secondary">{event.authorized_version}</Badge>
                          ) : (
                            <span className="text-sm text-muted-foreground">não verificada</span>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-xs" title={event.hash ?? ""}>
                          {shortHash(event.hash)}
                        </TableCell>
                        <TableCell>
                          {event.signed && event.anchored ? (
                            <Badge>assinado e ancorado</Badge>
                          ) : (
                            <Badge variant="outline">verificação incompleta</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {trail.status === "ready" && (
                <div className="flex items-center justify-between gap-3">
                  <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
                    Anterior
                  </Button>
                  <span className="text-sm">
                    Página {page} · {trail.data.total} eventos
                  </span>
                  <Button
                    variant="outline"
                    disabled={page * 50 >= trail.data.total}
                    onClick={() => setPage(page + 1)}
                  >
                    Próxima
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Exportação autorizada</CardTitle>
              <CardDescription>
                A exportação é decidida pelo serviço, com verificação de sessão, escopo e MFA
                recente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="justificativa">Justificativa</Label>
                <Textarea
                  id="justificativa"
                  value={exportReason}
                  onChange={(e) => setExportReason(e.target.value)}
                  placeholder="Finalidade da exportação e quem vai receber"
                />
              </div>
              <Button
                onClick={() => void handleExport()}
                disabled={!AUDIT_CONTRACT_AVAILABLE || exportState.status === "sending"}
                title={!AUDIT_CONTRACT_AVAILABLE ? AUDIT_UNAVAILABLE_REASON : undefined}
              >
                <Download className="mr-2 h-4 w-4" />
                Solicitar exportação
              </Button>
              {exportState.message && (
                <p className="text-sm text-muted-foreground">{exportState.message}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integridade">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Evidência de integridade</CardTitle>
              <CardDescription>
                Append-only assinado, cópia WORM/object lock e âncora externa periódica.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {integrity.status === "loading" && (
                <p className="text-sm text-muted-foreground">Consultando evidência…</p>
              )}
              {integrity.status === "unavailable" && <Unavailable reason={integrity.reason} />}
              {integrity.status === "ready" && (
                <dl className="grid gap-3 md:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted-foreground">Cadeia de hashes</dt>
                    <dd className="font-medium">{integrity.data.chain_status}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Última verificação</dt>
                    <dd className="font-medium">{dateTime(integrity.data.last_verified_at)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Assinatura</dt>
                    <dd className="font-medium">{integrity.data.signing}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Cópia WORM / object lock</dt>
                    <dd className="font-medium">{integrity.data.worm_copy}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Âncora externa</dt>
                    <dd className="font-medium">{integrity.data.external_anchor}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Última ancoragem</dt>
                    <dd className="font-medium">{dateTime(integrity.data.last_anchor_at)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Chave de auditoria preservada</dt>
                    <dd className="font-medium">
                      {integrity.data.audit_key_preserved ? "sim" : "não confirmado"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Trilha append-only</dt>
                    <dd className="font-medium">
                      {integrity.data.append_only ? "sim" : "não confirmado"}
                    </dd>
                  </div>
                </dl>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="solicitacoes">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Solicitações de titulares</CardTitle>
              <CardDescription>
                Acesso, correção e eliminação. Eliminação criptográfica só após a retenção e sem
                legal hold.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {requests.status === "loading" && (
                <p className="text-sm text-muted-foreground">Consultando solicitações…</p>
              )}
              {requests.status === "unavailable" && <Unavailable reason={requests.reason} />}
              {requests.status === "ready" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Protocolo</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Aberta em</TableHead>
                      <TableHead>Atualizada</TableHead>
                      <TableHead>Retenção / legal hold</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.data.requests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-sm text-muted-foreground">
                          Nenhuma solicitação registrada.
                        </TableCell>
                      </TableRow>
                    )}
                    {requests.data.requests.map((request) => {
                      const blocked = request.under_retention || request.legal_hold;
                      return (
                        <TableRow key={request.id}>
                          <TableCell>{request.protocol ?? "—"}</TableCell>
                          <TableCell>{request.type}</TableCell>
                          <TableCell>{request.status}</TableCell>
                          <TableCell>{dateTime(request.created_at)}</TableCell>
                          <TableCell>{dateTime(request.updated_at)}</TableCell>
                          <TableCell>
                            {blocked ? (
                              <span className="text-sm">
                                <Badge variant="destructive">eliminação bloqueada</Badge>
                                <span className="ml-2 text-muted-foreground">
                                  {request.retention_reason ?? "evidência sob retenção"}
                                </span>
                              </span>
                            ) : (
                              <Badge variant="outline">sem retenção declarada</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacidade">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Registro de tratamento</CardTitle>
              <CardDescription>
                Bases legais aparecem como a validar até revisão jurídica.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {privacy.status === "loading" && (
                <p className="text-sm text-muted-foreground">Consultando registro…</p>
              )}
              {privacy.status === "unavailable" && <Unavailable reason={privacy.reason} />}
              {privacy.status === "ready" && (
                <dl className="grid gap-3 md:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted-foreground">Finalidade</dt>
                    <dd className="font-medium">{privacy.data.finalidade ?? "não informada"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Bases legais</dt>
                    <dd className="font-medium">
                      {privacy.data.bases_legais.length > 0
                        ? privacy.data.bases_legais.join(", ")
                        : "não informadas"}
                      {privacy.data.bases_legais_status
                        ? ` (${privacy.data.bases_legais_status})`
                        : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Controlador</dt>
                    <dd className="font-medium">{privacy.data.controlador ?? "não informado"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Operador</dt>
                    <dd className="font-medium">{privacy.data.operador ?? "não informado"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Suboperadores</dt>
                    <dd className="font-medium">
                      {privacy.data.suboperadores.length > 0
                        ? privacy.data.suboperadores.join(", ")
                        : "não informados"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Transferência internacional</dt>
                    <dd className="font-medium">
                      {privacy.data.transferencia_internacional ?? "não informada"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">DPA</dt>
                    <dd className="font-medium">{privacy.data.dpa ?? "não informado"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">ROPA</dt>
                    <dd className="font-medium">{privacy.data.ropa ?? "não informado"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">RIPD</dt>
                    <dd className="font-medium">{privacy.data.ripd ?? "não informado"}</dd>
                  </div>
                </dl>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="isolamento" className="space-y-4">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Separação de chaves</CardTitle>
              <CardDescription>
                Conteúdo, backups, mapa por empresa e auditoria são chaves distintas. Aqui só
                aparece identificador e status.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {keys.status === "loading" && (
                <p className="text-sm text-muted-foreground">Consultando chaves…</p>
              )}
              {keys.status === "unavailable" && <Unavailable reason={keys.reason} />}
              {keys.status === "ready" && (
                <ul className="space-y-2">
                  {keys.data.map((key) => (
                    <li
                      key={key.id}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <div>
                        <p className="font-medium">{key.label}</p>
                        <p className="text-sm text-muted-foreground">{key.scope}</p>
                      </div>
                      <Badge variant="outline">{key.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle>Isolamento por camada</CardTitle>
              <CardDescription>
                O tenant vem da identidade autenticada; empresa escolhida por modelo ou payload não
                é aceita.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {isolation.status === "loading" && (
                <p className="text-sm text-muted-foreground">Consultando isolamento…</p>
              )}
              {isolation.status === "unavailable" && <Unavailable reason={isolation.reason} />}
              {isolation.status === "ready" && (
                <>
                  <p className="flex items-center gap-2 text-sm">
                    <ShieldCheck className="h-4 w-4" />
                    Origem do tenant: {isolation.data.tenant_source}
                  </p>
                  <ul className="space-y-2">
                    {isolation.data.layers.map((layer) => (
                      <li
                        key={layer.name}
                        className="flex items-center justify-between rounded-md border p-3"
                      >
                        <span>{layer.name}</span>
                        <Badge variant="outline">{layer.status}</Badge>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
