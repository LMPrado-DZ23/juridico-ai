import { useMemo, useState } from "react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  Info,
  Loader2,
  MessageSquarePlus,
  Pause,
  Play,
  Square,
} from "lucide-react";

type RoleKey = "defesa" | "critico" | "avaliador" | "auditor";

const ROLE_LABEL: Record<RoleKey, string> = {
  defesa: "Defesa",
  critico: "Crítico",
  avaliador: "Avaliador",
  auditor: "Auditor",
};

const ROLE_ORDER: RoleKey[] = ["defesa", "critico", "avaliador", "auditor"];

const STATUS_LABEL: Record<string, string> = {
  em_execucao: "Em execução",
  pausado: "Pausado",
  concluido: "Concluído",
  cancelado: "Cancelado",
  falhou: "Falhou",
};

interface ProviderModel {
  id: string;
  nome: string;
  autorizado: boolean;
}

interface Provider {
  id: string;
  nome: string;
  oficial: boolean;
  modelos: ProviderModel[];
}

interface DebateReference {
  id: string;
  descricao: string;
  fonte?: string | null;
  versao?: string | null;
  pagina?: number | null;
  estadoValidador?: string | null;
}

interface DebateMessage {
  id: string;
  rodada: number;
  papel: RoleKey;
  provedor?: string | null;
  modeloSolicitado?: string | null;
  modeloRetornado?: string | null;
  justificativa?: string | null;
  resultado?: string | null;
  argumentos?: string[] | null;
  objecoes?: string[] | null;
  respostas?: string[] | null;
  referencias?: DebateReference[] | null;
  tokens?: number | null;
  custoReais?: number | null;
  duracaoMs?: number | null;
  criadoEm?: string | null;
}

interface Intervention {
  id: string;
  instrucao: string;
  autor?: string | null;
  versao?: string | number | null;
  criadoEm?: string | null;
  teseDescartada?: string | null;
  justificativaDescarte?: string | null;
}

interface DebateSession {
  id: string;
  status: string;
  modo?: string | null;
  rodadasMax?: number | null;
  tetoTokens?: number | null;
  tetoReais?: number | null;
  tokensConsumidos?: number | null;
  custoReais?: number | null;
  duracaoMs?: number | null;
  versoesFontes?: { fonte: string; versao: string }[] | null;
  mensagens?: DebateMessage[] | null;
  intervencoes?: Intervention[] | null;
  controles?: { pausar?: boolean; retomar?: boolean; cancelar?: boolean } | null;
}

class DebateUnavailableError extends Error {}

function resolveApiBase(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const base = env?.VITE_API_BASE_URL;
  return base ? base.replace(/\/+$/, "") : null;
}

function newIdempotencyKey(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const base = resolveApiBase();
  if (!base) {
    throw new DebateUnavailableError(
      "Nenhum backend de debate está configurado neste ambiente. Nenhuma execução é simulada."
    );
  }

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 404) {
    throw new DebateUnavailableError(
      "O backend atual não expõe este endpoint de debate (404). A operação está indisponível."
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      body
        ? `Falha ${response.status} no backend de debate: ${body.slice(0, 300)}`
        : `Falha ${response.status} no backend de debate.`
    );
  }

  return (await response.json()) as T;
}

function formatCurrency(value: number | null | undefined): string {
  if (typeof value !== "number") return "Não informado pelo servidor";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDuration(ms: number | null | undefined): string {
  if (typeof ms !== "number") return "Não informado pelo servidor";
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "Não informado";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR");
}

export function DebateRoomTab({ processId }: { processId: string }) {
  const queryClient = useQueryClient();
  const apiConfigured = resolveApiBase() !== null;
  const online = useOnlineStatus();

  const [modo, setModo] = useState<"debater_processo" | "estressar_tese">("debater_processo");
  const [tese, setTese] = useState("");
  const [rodadas, setRodadas] = useState(3);
  const [tetoTokens, setTetoTokens] = useState("");
  const [tetoReais, setTetoReais] = useState("25");
  const [selecao, setSelecao] = useState<Record<RoleKey, { provedor: string; modelo: string }>>({
    defesa: { provedor: "", modelo: "" },
    critico: { provedor: "", modelo: "" },
    avaliador: { provedor: "", modelo: "" },
    auditor: { provedor: "", modelo: "" },
  });
  const [instrucao, setInstrucao] = useState("");
  const [teseDescartada, setTeseDescartada] = useState("");
  const [justificativaDescarte, setJustificativaDescarte] = useState("");
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  const provedoresQuery = useQuery({
    queryKey: ["debate", "provedores"],
    enabled: apiConfigured,
    retry: false,
    queryFn: () => apiRequest<{ provedores: Provider[] }>("/api/v1/debates/provedores"),
  });

  const sessaoQuery = useQuery({
    queryKey: ["debate", "sessao", processId],
    enabled: apiConfigured,
    retry: false,
    refetchInterval: (query) => {
      const data = query.state.data as DebateSession | null | undefined;
      return data && data.status === "em_execucao" ? 5000 : false;
    },
    queryFn: async () => {
      try {
        return await apiRequest<DebateSession | null>(
          `/api/v1/processos/${processId}/debates/atual`
        );
      } catch (error) {
        if (error instanceof DebateUnavailableError) return null;
        throw error;
      }
    },
  });

  const provedores = provedoresQuery.data?.provedores ?? [];
  const provedoresOficiais = provedores.filter((provedor) => provedor.oficial);
  const sessao = sessaoQuery.data ?? null;
  const mensagens = sessao?.mensagens ?? [];
  const intervencoes = sessao?.intervencoes ?? [];

  const indisponivel = !apiConfigured || provedoresQuery.isError || !online;
  const motivoIndisponivel = !online
    ? "Você está sem conexão: nenhuma chamada cobrada é disparada e nenhuma aprovação é possível offline."
    : !apiConfigured
      ? "Nenhum backend de debate está configurado neste ambiente."
      : provedoresQuery.error instanceof Error
        ? provedoresQuery.error.message
        : null;

  const violacoes = useMemo(() => {
    const lista: string[] = [];
    const { defesa, critico, avaliador, auditor } = selecao;

    if (!provedoresOficiais.length) {
      lista.push("Nenhum provedor oficial autorizado foi retornado pelo servidor.");
    }
    if (defesa.provedor && critico.provedor && defesa.provedor === critico.provedor) {
      lista.push("Defesa e Crítico precisam rodar em provedores distintos.");
    }
    if (
      avaliador.provedor &&
      (avaliador.provedor === defesa.provedor || avaliador.provedor === critico.provedor)
    ) {
      lista.push("O Avaliador precisa usar um terceiro provedor, diferente de Defesa e Crítico.");
    }
    if (
      auditor.provedor &&
      [defesa.provedor, critico.provedor, avaliador.provedor].includes(auditor.provedor)
    ) {
      lista.push(
        "A revisão do Auditor precisa vir de provedor diferente do autor de cada rodada."
      );
    }
    for (const papel of ROLE_ORDER) {
      if (!selecao[papel].provedor || !selecao[papel].modelo) {
        lista.push(`Selecione provedor e modelo autorizado para ${ROLE_LABEL[papel]}.`);
      }
    }
    if (modo === "estressar_tese" && !tese.trim()) {
      lista.push("Informe a tese que será estressada.");
    }
    if (rodadas < 1 || rodadas > 3) {
      lista.push("O debate permite de 1 a 3 rodadas.");
    }
    const teto = Number(tetoReais);
    if (!Number.isFinite(teto) || teto <= 0) {
      lista.push("Informe um teto em reais maior que zero.");
    }
    return lista;
  }, [selecao, provedoresOficiais.length, modo, tese, rodadas, tetoReais]);

  const divergenciasModelo = mensagens.filter(
    (mensagem) =>
      mensagem.modeloSolicitado &&
      mensagem.modeloRetornado &&
      mensagem.modeloSolicitado !== mensagem.modeloRetornado
  );

  const atribuicaoFalsa = useMemo(() => {
    const autores = new Set(
      mensagens
        .filter((mensagem) => mensagem.papel !== "auditor" && mensagem.provedor)
        .map((mensagem) => mensagem.provedor as string)
    );
    return mensagens.filter(
      (mensagem) =>
        mensagem.papel === "auditor" && mensagem.provedor && autores.has(mensagem.provedor)
    );
  }, [mensagens]);

  const invalidar = () =>
    queryClient.invalidateQueries({ queryKey: ["debate", "sessao", processId] });

  const iniciar = useMutation({
    mutationFn: () =>
      apiRequest<DebateSession>(`/api/v1/processos/${processId}/debates`, {
        method: "POST",
        headers: { "Idempotency-Key": newIdempotencyKey() },
        body: JSON.stringify({
          modo,
          tese: tese.trim() || null,
          rodadasMax: rodadas,
          tetoTokens: tetoTokens.trim() ? Number(tetoTokens) : null,
          tetoReais: Number(tetoReais),
          papeis: ROLE_ORDER.reduce(
            (acc, papel) => ({
              ...acc,
              [papel]: {
                provedor: selecao[papel].provedor,
                modelo: selecao[papel].modelo,
              },
            }),
            {} as Record<RoleKey, { provedor: string; modelo: string }>
          ),
        }),
      }),
    onSuccess: () => {
      setErroAcao(null);
      invalidar();
    },
    onError: (error) =>
      setErroAcao(error instanceof Error ? error.message : "Falha ao iniciar o debate."),
  });

  const controlar = useMutation({
    mutationFn: (acao: "pausar" | "retomar" | "cancelar") =>
      apiRequest<DebateSession>(`/api/v1/debates/${sessao?.id}/${acao}`, {
        method: "POST",
        headers: { "Idempotency-Key": newIdempotencyKey() },
      }),
    onSuccess: () => {
      setErroAcao(null);
      invalidar();
    },
    onError: (error) =>
      setErroAcao(error instanceof Error ? error.message : "Falha ao controlar o debate."),
  });

  const intervir = useMutation({
    mutationFn: () =>
      apiRequest<DebateSession>(`/api/v1/debates/${sessao?.id}/intervencoes`, {
        method: "POST",
        headers: { "Idempotency-Key": newIdempotencyKey() },
        body: JSON.stringify({
          instrucao: instrucao.trim(),
          teseDescartada: teseDescartada.trim() || null,
          justificativaDescarte: justificativaDescarte.trim() || null,
        }),
      }),
    onSuccess: () => {
      setErroAcao(null);
      setInstrucao("");
      setTeseDescartada("");
      setJustificativaDescarte("");
      invalidar();
    },
    onError: (error) =>
      setErroAcao(error instanceof Error ? error.message : "Falha ao registrar a intervenção."),
  });

  const emExecucao = sessao?.status === "em_execucao";
  const pausado = sessao?.status === "pausado";
  const controles = sessao?.controles ?? {};

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Sala de debate multi-IA</CardTitle>
          <CardDescription>
            Papéis Defesa, Crítico, Avaliador e Auditor. Não há papel Juiz. O debate é opcional e
            acionado por clique: o modelo único permanece o padrão inicial.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Sem promoção automática</AlertTitle>
            <AlertDescription>
              Tornar o debate o padrão exige estudo confirmatório e custo dentro do teto. Sem dados
              suficientes, ele permanece opcional.
            </AlertDescription>
          </Alert>

          {indisponivel && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Sala de debate indisponível</AlertTitle>
              <AlertDescription>
                {motivoIndisponivel ?? "O backend de debate não respondeu."} Nenhuma execução é
                simulada e nenhuma chamada cobrada é disparada.
              </AlertDescription>
            </Alert>
          )}

          {sessaoQuery.isError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Não foi possível ler o debate deste processo</AlertTitle>
              <AlertDescription>
                {sessaoQuery.error instanceof Error
                  ? sessaoQuery.error.message
                  : "Falha ao consultar o debate."}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => setModo("debater_processo")}
              variant={modo === "debater_processo" ? "default" : "outline"}
              aria-pressed={modo === "debater_processo"}
            >
              Debater processo
            </Button>
            <Button
              type="button"
              variant={modo === "estressar_tese" ? "default" : "outline"}
              aria-pressed={modo === "estressar_tese"}
              onClick={() => setModo("estressar_tese")}
            >
              Estressar tese
            </Button>
          </div>

          {modo === "estressar_tese" && (
            <div className="space-y-2">
              <Label htmlFor="debate-tese">Tese a estressar</Label>
              <Textarea
                id="debate-tese"
                value={tese}
                onChange={(event) => setTese(event.target.value)}
                placeholder="Descreva a tese que será submetida ao Crítico e ao Avaliador."
              />
            </div>
          )}

          <fieldset className="grid gap-4 md:grid-cols-2">
            <legend className="text-sm font-medium">Provedores e modelos por papel</legend>
            {ROLE_ORDER.map((papel) => {
              const provedorAtual = provedoresOficiais.find(
                (provedor) => provedor.id === selecao[papel].provedor
              );
              const modelos = (provedorAtual?.modelos ?? []).filter((modelo) => modelo.autorizado);
              return (
                <div key={papel} className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">{ROLE_LABEL[papel]}</p>
                  <Label htmlFor={`provedor-${papel}`}>Provedor oficial</Label>
                  <Select
                    value={selecao[papel].provedor}
                    onValueChange={(value) =>
                      setSelecao((atual) => ({
                        ...atual,
                        [papel]: { provedor: value, modelo: "" },
                      }))
                    }
                  >
                    <SelectTrigger id={`provedor-${papel}`}>
                      <SelectValue placeholder="Selecione um provedor" />
                    </SelectTrigger>
                    <SelectContent>
                      {provedoresOficiais.map((provedor) => (
                        <SelectItem key={provedor.id} value={provedor.id}>
                          {provedor.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Label htmlFor={`modelo-${papel}`}>Modelo autorizado</Label>
                  <Select
                    value={selecao[papel].modelo}
                    disabled={!selecao[papel].provedor}
                    onValueChange={(value) =>
                      setSelecao((atual) => ({
                        ...atual,
                        [papel]: { ...atual[papel], modelo: value },
                      }))
                    }
                  >
                    <SelectTrigger id={`modelo-${papel}`}>
                      <SelectValue placeholder="Selecione um modelo" />
                    </SelectTrigger>
                    <SelectContent>
                      {modelos.map((modelo) => (
                        <SelectItem key={modelo.id} value={modelo.id}>
                          {modelo.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {papel === "auditor" && (
                    <p className="text-xs text-muted-foreground">
                      Combina validador determinístico com revisão de provedor diferente do autor da
                      rodada.
                    </p>
                  )}
                </div>
              );
            })}
          </fieldset>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="debate-rodadas">Rodadas (máximo 3)</Label>
              <Input
                id="debate-rodadas"
                type="number"
                min={1}
                max={3}
                value={rodadas}
                onChange={(event) => setRodadas(Number(event.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="debate-tokens">Teto de tokens (opcional)</Label>
              <Input
                id="debate-tokens"
                type="number"
                min={0}
                value={tetoTokens}
                onChange={(event) => setTetoTokens(event.target.value)}
                placeholder="Sem teto informado"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="debate-reais">Teto por processo (R$)</Label>
              <Input
                id="debate-reais"
                type="number"
                min={0}
                step="0.01"
                value={tetoReais}
                onChange={(event) => setTetoReais(event.target.value)}
              />
            </div>
          </div>

          {violacoes.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Configuração bloqueada</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-4">
                  {violacoes.map((violacao) => (
                    <li key={violacao}>{violacao}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {erroAcao && (
            <div role="alert" aria-live="assertive">
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Ação não concluída</AlertTitle>
                <AlertDescription>{erroAcao}</AlertDescription>
              </Alert>
            </div>
          )}

          <Button
            type="button"
            aria-busy={iniciar.isPending}
            disabled={indisponivel || violacoes.length > 0 || iniciar.isPending || emExecucao}
            onClick={() => iniciar.mutate()}
          >
            {iniciar.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Solicitando debate...
              </>
            ) : modo === "estressar_tese" ? (
              "Estressar tese"
            ) : (
              "Debater processo"
            )}
          </Button>
        </CardContent>
      </Card>

      {sessao && (
        <Card>
          <CardHeader>
            <CardTitle>Debate {sessao.id}</CardTitle>
            <CardDescription role="status" aria-live="polite">
              Estado: {STATUS_LABEL[sessao.status] ?? sessao.status}. O estado é escrito pelo
              servidor; a tela não avança rodadas por conta própria.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Consumo real de tokens</p>
                <p className="text-sm font-medium">
                  {typeof sessao.tokensConsumidos === "number"
                    ? sessao.tokensConsumidos
                    : "Não informado pelo servidor"}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Custo medido</p>
                <p className="text-sm font-medium">{formatCurrency(sessao.custoReais)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Tempo</p>
                <p className="text-sm font-medium">{formatDuration(sessao.duracaoMs)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!emExecucao || !controles.pausar || controlar.isPending}
                onClick={() => controlar.mutate("pausar")}
              >
                <Pause className="mr-1 h-4 w-4" /> Pausar
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!pausado || !controles.retomar || controlar.isPending}
                onClick={() => controlar.mutate("retomar")}
              >
                <Play className="mr-1 h-4 w-4" /> Retomar
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={
                  (!emExecucao && !pausado) || !controles.cancelar || controlar.isPending
                }
                onClick={() => controlar.mutate("cancelar")}
              >
                <Square className="mr-1 h-4 w-4" /> Cancelar
              </Button>
            </div>
            {!controles.pausar && !controles.retomar && !controles.cancelar && (
              <p className="text-xs text-muted-foreground">
                Pausa, retomada e cancelamento não são suportados neste ambiente.
              </p>
            )}

            {divergenciasModelo.length > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Divergência de modelo</AlertTitle>
                <AlertDescription>
                  Em {divergenciasModelo.length} mensagem(ns) o modelo retornado difere do
                  solicitado. A autoria exibida é a do modelo efetivamente retornado; nenhuma troca
                  silenciosa é aceita.
                </AlertDescription>
              </Alert>
            )}

            {atribuicaoFalsa.length > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Atribuição falsa bloqueada</AlertTitle>
                <AlertDescription>
                  A revisão do Auditor veio do mesmo provedor do autor em {atribuicaoFalsa.length}{" "}
                  rodada(s). O Auditor exige validador determinístico e revisão de provedor diferente
                  do autor.
                </AlertDescription>
              </Alert>
            )}

            {sessao.versoesFontes && sessao.versoesFontes.length > 0 && (
              <div className="space-y-1">
                <p className="text-sm font-medium">Versões de fontes</p>
                <ul className="text-sm text-muted-foreground">
                  {sessao.versoesFontes.map((fonte) => (
                    <li key={`${fonte.fonte}-${fonte.versao}`}>
                      {fonte.fonte} — versão {fonte.versao}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className="space-y-3"
              role="log"
              aria-live="polite"
              aria-label="Mensagens do debate por rodada"
            >
              {mensagens.map((mensagem) => (
                <div key={mensagem.id} className="space-y-2 rounded-lg border p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">Rodada {mensagem.rodada}</Badge>
                    <Badge>{ROLE_LABEL[mensagem.papel] ?? mensagem.papel}</Badge>
                    {mensagem.provedor && (
                      <span className="text-xs text-muted-foreground">
                        Provedor: {mensagem.provedor}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(mensagem.criadoEm)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Modelo solicitado: {mensagem.modeloSolicitado ?? "não informado"} · Modelo
                    retornado: {mensagem.modeloRetornado ?? "não informado"}
                  </p>
                  {mensagem.modeloSolicitado &&
                    mensagem.modeloRetornado &&
                    mensagem.modeloSolicitado !== mensagem.modeloRetornado && (
                      <Badge variant="destructive">Modelo divergente</Badge>
                    )}
                  {mensagem.justificativa && (
                    <div>
                      <p className="text-xs font-medium">Justificativa</p>
                      <p className="text-sm">{mensagem.justificativa}</p>
                    </div>
                  )}
                  {mensagem.resultado && (
                    <div>
                      <p className="text-xs font-medium">Resultado</p>
                      <p className="text-sm">{mensagem.resultado}</p>
                    </div>
                  )}
                  {mensagem.argumentos && mensagem.argumentos.length > 0 && (
                    <div>
                      <p className="text-xs font-medium">Argumentos</p>
                      <ul className="list-disc pl-4 text-sm">
                        {mensagem.argumentos.map((argumento) => (
                          <li key={argumento}>{argumento}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {mensagem.objecoes && mensagem.objecoes.length > 0 && (
                    <div>
                      <p className="text-xs font-medium">Objeções</p>
                      <ul className="list-disc pl-4 text-sm">
                        {mensagem.objecoes.map((objecao) => (
                          <li key={objecao}>{objecao}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {mensagem.respostas && mensagem.respostas.length > 0 && (
                    <div>
                      <p className="text-xs font-medium">Respostas</p>
                      <ul className="list-disc pl-4 text-sm">
                        {mensagem.respostas.map((resposta) => (
                          <li key={resposta}>{resposta}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {mensagem.referencias && mensagem.referencias.length > 0 && (
                    <div>
                      <p className="text-xs font-medium">Referências</p>
                      <ul className="list-disc pl-4 text-sm">
                        {mensagem.referencias.map((referencia) => (
                          <li key={referencia.id}>
                            {referencia.descricao}
                            {referencia.fonte ? ` — ${referencia.fonte}` : ""}
                            {referencia.versao ? ` (versão ${referencia.versao})` : ""}
                            {typeof referencia.pagina === "number"
                              ? `, página ${referencia.pagina}`
                              : ""}
                            {referencia.estadoValidador
                              ? ` · ${referencia.estadoValidador}`
                              : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Tokens: {typeof mensagem.tokens === "number" ? mensagem.tokens : "não informado"}{" "}
                    · Custo: {formatCurrency(mensagem.custoReais)} · Tempo:{" "}
                    {formatDuration(mensagem.duracaoMs)}
                  </p>
                </div>
              ))}
              {mensagens.length === 0 && (
                <p className="text-sm text-muted-foreground" role="status">
                  Nenhuma rodada retornada pelo servidor até agora.
                </p>
              )}
            </div>

            <div className="space-y-2 rounded-lg border p-3">
              <p className="text-sm font-medium">Intervenção humana entre rodadas</p>
              <p className="text-xs text-muted-foreground">
                A instrução é registrada com identidade e versão pelo servidor. Apenas justificativas
                e resultados são exibidos; não se solicita raciocínio interno privado.
              </p>
              <Label htmlFor="debate-instrucao">Instrução</Label>
              <Textarea
                id="debate-instrucao"
                value={instrucao}
                onChange={(event) => setInstrucao(event.target.value)}
              />
              <Label htmlFor="debate-tese-descartada">Tese descartada (opcional)</Label>
              <Input
                id="debate-tese-descartada"
                value={teseDescartada}
                onChange={(event) => setTeseDescartada(event.target.value)}
              />
              <Label htmlFor="debate-justificativa-descarte">
                Justificativa do descarte (opcional)
              </Label>
              <Textarea
                id="debate-justificativa-descarte"
                value={justificativaDescarte}
                onChange={(event) => setJustificativaDescarte(event.target.value)}
              />
              <Button
                type="button"
                disabled={!instrucao.trim() || intervir.isPending || (!emExecucao && !pausado)}
                onClick={() => intervir.mutate()}
              >
                <MessageSquarePlus className="mr-1 h-4 w-4" /> Registrar intervenção
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Intervenções e decisões descartadas</p>
              {intervencoes.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Nenhuma intervenção registrada pelo servidor.
                </p>
              )}
              {intervencoes.map((intervencao) => (
                <div key={intervencao.id} className="rounded-lg border p-3 text-sm">
                  <p className="text-xs text-muted-foreground">
                    {intervencao.autor ?? "Identidade não informada"} · versão{" "}
                    {intervencao.versao ?? "não informada"} · {formatDateTime(intervencao.criadoEm)}
                  </p>
                  <p className="mt-1">{intervencao.instrucao}</p>
                  {intervencao.teseDescartada && (
                    <p className="mt-1 text-muted-foreground">
                      Tese descartada: {intervencao.teseDescartada}
                      {intervencao.justificativaDescarte
                        ? ` — ${intervencao.justificativaDescarte}`
                        : ""}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
