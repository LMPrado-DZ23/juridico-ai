import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Filter,
  FileSignature,
  Bot,
  ChevronRight,
  Gavel,
  Users,
  Lock,
  AlertTriangle,
  History,
  ShieldCheck,
  FileDown,
  FileText,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { z } from "zod";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { useLegalDrafts, useLegalTemplates, useCreateLegalDraft } from "../hooks/useLegalDrafts";
import { legalDraftService } from "../services/legalDraftService";
import {
  ApprovalQueueSchema,
  DraftMutationResultSchema,
  HumanDecisionResponseSchema,
  LegalDraftSchema,
  ManifestResponseSchema,
  canExportDraft,
} from "../contracts/draft";
import { useClients } from "@/modules/crm/hooks/use-crm";
import { useProcesses } from "@/modules/legal-process/hooks/use-process";
import type {
  ApprovalQueueItem,
  HumanDecisionInput,
  LegalDraft,
  LegalDraftVersion,
  VersionManifest,
} from "../types";

const CATEGORIES = [
  "Petição Inicial",
  "Contestação",
  "Réplica",
  "Recurso",
  "Agravo",
  "Apelação",
  "Procuração",
  "Contrato",
  "Notificação",
];

const STATUS_LABELS: Record<string, string> = {
  rascunho: "Rascunho",
  em_revisao: "Em revisão",
  devolvido: "Devolvido",
  aprovado: "Aprovado",
  exportado: "Exportado",
  draft: "Rascunho",
  review: "Em revisão",
  final: "Estado legado (não classificado)",
};

const NAO_INFORMADO = "Não informado pelo servidor";
type FilaEstado =
  | "idle"
  | "carregando"
  | "indisponivel"
  | "sessao_expirada"
  | "sem_permissao"
  | "nao_encontrada"
  | "offline"
  | "resposta_invalida"
  | "servidor";

const FILA_ERRO_TITULO: Record<Exclude<FilaEstado, "idle" | "carregando">, string> = {
  indisponivel: "Fila de aprovação indisponível",
  sessao_expirada: "Sessão expirada",
  sem_permissao: "Sem permissão para consultar a fila",
  nao_encontrada: "Endpoint da fila não encontrado",
  offline: "Sem conexão com a fila de aprovação",
  resposta_invalida: "Resposta inválida da fila de aprovação",
  servidor: "Erro no serviço de aprovação",
};

/** Toda ação sensível tenta o serviço autorizado. Sem ele, a tela registra indisponibilidade e não concede nada. */
async function tentarServico<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
  idempotencyKey?: string,
) {
  try {
    const data = await apiRequest(path, {
      method: init?.method,
      headers: {
        ...(init?.headers ?? {}),
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
      schema,
    });
    return { ok: true as const, data };
  } catch (error) {
    return {
      ok: false as const,
      motivo: error instanceof ApiClientError ? error.message : "serviço de minuta indisponível",
    };
  }
}

function diffLinhas(a: string, b: string) {
  const A = a.split("\n");
  const B = b.split("\n");
  const setA = new Set(A);
  const setB = new Set(B);
  return {
    removidas: A.filter((l) => !setB.has(l)),
    adicionadas: B.filter((l) => !setA.has(l)),
  };
}

export default function LegalDraftsPage({
  initialTab = "pecas",
}: {
  initialTab?: "pecas" | "fila";
}) {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newDraft, setNewDraft] = useState({
    title: "",
    category: "",
    template_id: "",
    client_id: "",
    process_id: "",
  });

  const [aba, setAba] = useState<"pecas" | "fila">(initialTab);
  const [selecionada, setSelecionada] = useState<LegalDraft | null>(null);
  const [detalheAberto, setDetalheAberto] = useState(false);

  // Fila de aprovação (somente leitura do servidor)
  const [fila, setFila] = useState<ApprovalQueueItem[] | null>(null);
  const [filaEstado, setFilaEstado] = useState<FilaEstado>("idle");
  const [filaMotivo, setFilaMotivo] = useState("");
  const [filaAbrindoId, setFilaAbrindoId] = useState<string | null>(null);
  const [filaAcaoMsg, setFilaAcaoMsg] = useState("");

  // Decisão humana
  const [decisao, setDecisao] = useState<HumanDecisionInput>({
    advogado: "",
    oab: "",
    teses: "",
    instrucao: "",
    alcada_reais: "",
    versao_politica: "",
    versao_exata: null,
  });
  const [decisaoMsg, setDecisaoMsg] = useState("");
  const [decisaoEnviando, setDecisaoEnviando] = useState(false);

  // Versões / manifesto / ações
  const [versoes, setVersoes] = useState<LegalDraftVersion[]>([]);
  const [versaoA, setVersaoA] = useState<number | null>(null);
  const [versaoB, setVersaoB] = useState<number | null>(null);
  const [manifesto, setManifesto] = useState<VersionManifest | null>(null);
  const [manifestoMsg, setManifestoMsg] = useState("");
  const [acaoMsg, setAcaoMsg] = useState("");
  const [acaoCarregando, setAcaoCarregando] = useState(false);
  const [conteudoEditavel, setConteudoEditavel] = useState("");
  const [salvandoConteudo, setSalvandoConteudo] = useState(false);

  const { data: drafts, isLoading } = useLegalDrafts();
  const { data: templates } = useLegalTemplates();
  const { data: clients } = useClients();
  const { data: processes } = useProcesses();
  const createDraft = useCreateLegalDraft();

  const { data: versoesGravadas } = useQuery({
    queryKey: ["legal-draft-versions", selecionada?.id],
    queryFn: () => legalDraftService.getVersions(selecionada!.id),
    enabled: !!selecionada?.id,
  });

  useEffect(() => {
    const lista = versoesGravadas ?? [];
    setVersoes(lista);
    const anterior = lista[lista.length - 2];
    const ultima = lista[lista.length - 1];
    if (anterior && ultima) {
      setVersaoA(anterior.version);
      setVersaoB(ultima.version);
    } else if (ultima) {
      setVersaoA(ultima.version);
      setVersaoB(ultima.version);
    } else {
      setVersaoA(null);
      setVersaoB(null);
    }
  }, [versoesGravadas]);

  const abrirDetalhe = (draft: LegalDraft) => {
    setSelecionada(draft);
    setDetalheAberto(true);
    setDecisaoMsg("");
    setAcaoMsg("");
    setManifesto(null);
    setManifestoMsg("");
    setConteudoEditavel(draft.content ?? "");
    setDecisao((d) => ({ ...d, versao_exata: draft.version ?? null }));
  };

  const carregarFila = async () => {
    setFilaEstado("carregando");
    try {
      const payload = await apiRequest("/api/v1/aprovacoes?status=pendente", {
        schema: ApprovalQueueSchema,
      });
      const items = Array.isArray(payload) ? payload : payload.items;
      setFila(items as ApprovalQueueItem[]);
      setFilaEstado("idle");
      setFilaMotivo("");
    } catch (error) {
      setFila(null);
      const kind = error instanceof ApiClientError ? error.kind : "unavailable";
      const estado: FilaEstado =
        kind === "unauthorized"
          ? "sessao_expirada"
          : kind === "forbidden"
            ? "sem_permissao"
            : kind === "not_found"
              ? "nao_encontrada"
              : kind === "offline"
                ? "offline"
                : kind === "invalid_response"
                  ? "resposta_invalida"
                  : kind === "server"
                    ? "servidor"
                    : "indisponivel";
      setFilaEstado(estado);
      setFilaMotivo(
        error instanceof ApiClientError ? error.message : "resposta inesperada do serviço",
      );
    }
  };

  const abrirVersaoDaFila = async (item: ApprovalQueueItem) => {
    setFilaAbrindoId(item.minuta_id);
    setFilaAcaoMsg("");
    try {
      const versao = item.versao_exata === undefined ? "" : `?versao=${item.versao_exata}`;
      const draft = await apiRequest(`/api/v1/minutas/${item.minuta_id}${versao}`, {
        schema: LegalDraftSchema,
      });
      setSelecionada(draft as unknown as LegalDraft);
      setDetalheAberto(true);
      setDecisao((current) => ({ ...current, versao_exata: item.versao_exata ?? null }));
    } catch (error) {
      setFilaAcaoMsg(
        error instanceof ApiClientError
          ? `Não foi possível abrir a versão da fila: ${error.message}`
          : "Não foi possível abrir a versão da fila.",
      );
    } finally {
      setFilaAbrindoId(null);
    }
  };

  useEffect(() => {
    if (aba === "fila" && filaEstado === "idle" && fila === null) {
      void carregarFila();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aba]);

  const enviarDecisao = async () => {
    if (!selecionada) return;
    setDecisaoEnviando(true);
    setDecisaoMsg("");
    const r = await tentarServico(
      `/api/v1/minutas/${selecionada.id}/decisoes`,
      HumanDecisionResponseSchema,
      {
        method: "POST",
        body: JSON.stringify(decisao),
      },
      crypto.randomUUID(),
    );
    setDecisaoEnviando(false);
    if (r.ok) {
      setDecisaoMsg("Decisão registrada pelo servidor. A tela não altera o estado da minuta.");
      queryClient.invalidateQueries({ queryKey: ["legal-drafts"] });
    } else {
      setDecisaoMsg(
        `Decisão NÃO registrada: ${r.motivo}. Nenhuma aprovação foi concedida por esta tela.`,
      );
    }
  };

  const solicitarNovaRevisao = async () => {
    if (!selecionada) return;
    setAcaoCarregando(true);
    setAcaoMsg("");
    const r = await tentarServico(
      `/api/v1/minutas/${selecionada.id}`,
      DraftMutationResultSchema,
      {
        method: "PATCH",
        body: JSON.stringify({ status: "em_revisao" }),
      },
      crypto.randomUUID(),
    );
    setAcaoCarregando(false);
    if (r.ok) {
      setAcaoMsg("Nova revisão solicitada. A aprovação anterior foi invalidada pelo servidor.");
      queryClient.invalidateQueries({ queryKey: ["legal-drafts"] });
    } else {
      setAcaoMsg(
        `Não foi possível solicitar nova revisão: ${r.motivo}. A minuta continua no estado anterior.`,
      );
    }
  };

  const salvarConteudo = async () => {
    if (!selecionada || aprovadaOuExportada) return;
    setSalvandoConteudo(true);
    setAcaoMsg("");
    try {
      await legalDraftService.updateDraft(selecionada.id, { content: conteudoEditavel });
      setSelecionada((current) => (current ? { ...current, content: conteudoEditavel } : current));
      setAcaoMsg(
        "Alteração enviada ao serviço autorizado; a nova versão depende da resposta do servidor.",
      );
      queryClient.invalidateQueries({ queryKey: ["legal-draft-versions", selecionada.id] });
      queryClient.invalidateQueries({ queryKey: ["legal-drafts"] });
    } catch (error) {
      setAcaoMsg(
        error instanceof ApiClientError
          ? `Alteração não salva: ${error.message}`
          : "Alteração não salva: serviço de minuta indisponível.",
      );
    } finally {
      setSalvandoConteudo(false);
    }
  };

  const exportarDocx = async () => {
    if (!selecionada) return;
    setAcaoCarregando(true);
    setAcaoMsg("");
    const r = await tentarServico(
      `/api/v1/minutas/${selecionada.id}/exportacoes`,
      DraftMutationResultSchema,
      {
        method: "POST",
      },
      crypto.randomUUID(),
    );
    setAcaoCarregando(false);
    if (r.ok) {
      setAcaoMsg("Exportação solicitada ao serviço autorizado.");
      queryClient.invalidateQueries({ queryKey: ["legal-drafts"] });
    } else {
      setAcaoMsg(`Exportação indisponível: ${r.motivo}. Nenhum arquivo foi gerado por esta tela.`);
    }
  };

  const carregarManifesto = async () => {
    if (!selecionada) return;
    setManifestoMsg("Consultando manifesto...");
    const r = await tentarServico(
      `/api/v1/minutas/${selecionada.id}/manifesto`,
      ManifestResponseSchema,
    );
    if (r.ok) {
      setManifesto(r.data as VersionManifest);
      setManifestoMsg("");
    } else {
      setManifesto(null);
      setManifestoMsg(`Manifesto indisponível: ${r.motivo}.`);
    }
  };

  const handleCreate = async () => {
    createDraft.mutate({
      ...newDraft,
    });
    setIsCreateOpen(false);
  };

  const conteudoA = versoes.find((v) => v.version === versaoA)?.content ?? "";
  const conteudoB = versoes.find((v) => v.version === versaoB)?.content ?? "";
  const diff =
    versaoA !== null && versaoB !== null && versaoA !== versaoB
      ? diffLinhas(conteudoA, conteudoB)
      : null;

  const estadoSelecionada = selecionada ? String(selecionada.status) : "";
  const aprovadaOuExportada = estadoSelecionada === "aprovado" || estadoSelecionada === "exportado";
  const citacoesInformadas = selecionada?.citation_states !== undefined;
  const estadosCitacao: string[] = selecionada?.citation_states ?? [];
  const citacoesLiberadas =
    citacoesInformadas &&
    estadosCitacao.length > 0 &&
    estadosCitacao.every((estado) => estado === "CONFIRMADA" || estado === "SUBSTITUÍVEL");
  const exportacaoLiberada = canExportDraft({
    status: estadoSelecionada,
    citationStates: citacoesInformadas ? estadosCitacao : undefined,
    exportable: selecionada?.exportable,
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Peças Jurídicas</h1>
          <p className="text-muted-foreground">
            Minutas com estado do servidor, fila de aprovação do revisor e manifesto da versão.
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full gap-2">
              <Plus className="h-4 w-4" />
              Nova Peça
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Gerar Nova Peça Jurídica</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Título</label>
                <Input
                  placeholder="Ex: Petição Inicial - Indenização"
                  value={newDraft.title}
                  onChange={(e) => setNewDraft({ ...newDraft, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Categoria</label>
                <Select onValueChange={(val) => setNewDraft({ ...newDraft, category: val })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Modelo Base</label>
                <Select onValueChange={(val) => setNewDraft({ ...newDraft, template_id: val })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um modelo" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates?.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Cliente</label>
                  <Select onValueChange={(val) => setNewDraft({ ...newDraft, client_id: val })}>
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
                  <label className="text-sm font-medium">Processo</label>
                  <Select onValueChange={(val) => setNewDraft({ ...newDraft, process_id: val })}>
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
              <p className="text-xs text-muted-foreground">
                A minuta nasce em rascunho. Aprovação e exportação só existem pelo serviço
                autorizado.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreate} disabled={!newDraft.title || !newDraft.category}>
                <Bot className="h-4 w-4 mr-2" />
                Gerar com Sofia
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant={aba === "pecas" ? "default" : "outline"}
          className="rounded-full gap-2"
          onClick={() => setAba("pecas")}
        >
          <FileSignature className="h-4 w-4" />
          Minutas
        </Button>
        <Button
          variant={aba === "fila" ? "default" : "outline"}
          className="rounded-full gap-2"
          onClick={() => setAba("fila")}
        >
          <ShieldCheck className="h-4 w-4" />
          Fila de aprovação
        </Button>
      </div>

      {aba === "pecas" && (
        <>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por título, categoria ou cliente..."
                className="pl-10 rounded-full"
              />
            </div>
            <Button variant="outline" className="rounded-full gap-2">
              <Filter className="h-4 w-4" />
              Filtros
            </Button>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Peça Jurídica</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Vínculos</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Versão</TableHead>
                  <TableHead>Última Alteração</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center italic">
                      Carregando peças...
                    </TableCell>
                  </TableRow>
                ) : drafts?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center italic">
                      Nenhuma peça gerada ainda.
                    </TableCell>
                  </TableRow>
                ) : (
                  drafts?.map((draft: LegalDraft) => (
                    <TableRow key={draft.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <FileSignature className="h-5 w-5 text-primary" />
                          <span className="font-semibold">{draft.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{draft.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {draft.client && (
                            <span className="text-xs flex items-center gap-1">
                              <Users className="h-3 w-3" /> {draft.client.name}
                            </span>
                          )}
                          {draft.process && (
                            <span className="text-xs flex items-center gap-1">
                              <Gavel className="h-3 w-3" /> {draft.process.title}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            draft.status === "aprovado" || draft.status === "exportado"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {STATUS_LABELS[String(draft.status)] ??
                            "Estado não informado pelo servidor"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {draft.version ?? NAO_INFORMADO}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {draft.updated_at
                          ? format(new Date(draft.updated_at), "dd/MM/yyyy")
                          : NAO_INFORMADO}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Abrir minuta ${draft.title}`}
                          onClick={() => abrirDetalhe(draft)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {aba === "fila" && (
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Fila de aprovação do revisor</h2>
              <p className="text-sm text-muted-foreground">
                Somente leitura do servidor. A tela não decide nem aprova por conta própria.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => void carregarFila()}
              disabled={filaEstado === "carregando"}
            >
              Atualizar
            </Button>
          </div>

          {filaEstado === "carregando" && (
            <p className="text-sm italic">Consultando a fila de aprovação...</p>
          )}

          {!(["idle", "carregando"] as FilaEstado[]).includes(filaEstado) && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              <AlertTriangle className="h-4 w-4 mt-0.5 text-amber-600" />
              <div>
                <p className="font-medium">
                  {FILA_ERRO_TITULO[filaEstado as Exclude<FilaEstado, "idle" | "carregando">]}
                </p>
                <p className="text-muted-foreground">{filaMotivo}. Nenhum item foi simulado.</p>
              </div>
            </div>
          )}

          {fila && fila.length === 0 && (
            <p className="text-sm italic">Nenhuma minuta pendente de aprovação.</p>
          )}

          {fila && fila.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Minuta</TableHead>
                  <TableHead>Versão exata</TableHead>
                  <TableHead>Hash canônico</TableHead>
                  <TableHead>Citações</TableHead>
                  <TableHead>Alçada / limite</TableHead>
                  <TableHead>Teses descartadas</TableHead>
                  <TableHead>Instrução</TableHead>
                  <TableHead>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fila.map((item, i) => (
                  <TableRow key={`${item.minuta_id}-${i}`}>
                    <TableCell className="font-medium">{item.titulo ?? item.minuta_id}</TableCell>
                    <TableCell>{item.versao_exata ?? NAO_INFORMADO}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {item.hash_canonico ?? NAO_INFORMADO}
                    </TableCell>
                    <TableCell>
                      {item.vinculos_citacao?.length
                        ? item.vinculos_citacao.map((v, j) => (
                            <div key={j} className="text-xs">
                              {v.citacao} {v.estado ? `— ${v.estado}` : ""}{" "}
                              {v.pagina ? `(p. ${v.pagina})` : ""}
                            </div>
                          ))
                        : NAO_INFORMADO}
                    </TableCell>
                    <TableCell>
                      {item.alcada ?? NAO_INFORMADO}
                      {item.limite_autorizado_reais !== undefined
                        ? ` — R$ ${item.limite_autorizado_reais}`
                        : ` — limite ${NAO_INFORMADO.toLowerCase()}`}
                    </TableCell>
                    <TableCell>
                      {item.teses_descartadas?.length
                        ? item.teses_descartadas.join("; ")
                        : NAO_INFORMADO}
                    </TableCell>
                    <TableCell>{item.instrucao ?? NAO_INFORMADO}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void abrirVersaoDaFila(item)}
                        disabled={filaAbrindoId === item.minuta_id}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        {filaAbrindoId === item.minuta_id ? "Abrindo…" : "Abrir versão"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {filaAcaoMsg && (
            <p className="text-sm text-amber-700 dark:text-amber-300">{filaAcaoMsg}</p>
          )}
        </div>
      )}

      <Dialog open={detalheAberto} onOpenChange={setDetalheAberto}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selecionada?.title ?? "Minuta"}</DialogTitle>
          </DialogHeader>

          {selecionada && (
            <div className="space-y-6 py-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge>
                  {STATUS_LABELS[estadoSelecionada] ?? "Estado não informado pelo servidor"}
                </Badge>
                <span className="text-muted-foreground">
                  Versão: {selecionada.version ?? NAO_INFORMADO}
                </span>
              </div>

              {aprovadaOuExportada && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                  <Lock className="h-4 w-4 mt-0.5 text-amber-600" />
                  <div>
                    <p className="font-medium">Minuta aprovada ou exportada</p>
                    <p className="text-muted-foreground">
                      Qualquer edição invalida a aprovação anterior. A edição direta está bloqueada
                      nesta tela; a abertura de nova revisão depende do servidor.
                    </p>
                  </div>
                </div>
              )}

              <section className="space-y-2" aria-live="polite">
                <h3 className="font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Status das citações
                </h3>
                {estadosCitacao.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Status das citações não informado pelo servidor. Exportação bloqueada.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {estadosCitacao.map((estado, index) => (
                      <Badge
                        key={`${estado}-${index}`}
                        variant={
                          estado === "CONFIRMADA" || estado === "SUBSTITUÍVEL"
                            ? "default"
                            : "destructive"
                        }
                      >
                        {estado}
                      </Badge>
                    ))}
                  </div>
                )}
                {!citacoesLiberadas && estadosCitacao.length > 0 && (
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Há citação não confirmada, indisponível ou conflitante. O servidor deve liberar
                    a minuta antes da exportação.
                  </p>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Editor da minuta
                </h3>
                <p className="text-xs text-muted-foreground">
                  O texto é salvo somente pelo serviço autorizado. Minutas aprovadas ou exportadas
                  ficam bloqueadas; qualquer alteração server-side deve criar nova versão e
                  invalidar a aprovação anterior.
                </p>
                <Textarea
                  aria-label="Conteúdo da minuta"
                  value={conteudoEditavel}
                  onChange={(event) => setConteudoEditavel(event.target.value)}
                  disabled={aprovadaOuExportada || salvandoConteudo}
                  className="min-h-72 font-mono text-sm leading-6"
                />
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => void salvarConteudo()}
                    disabled={
                      aprovadaOuExportada ||
                      salvandoConteudo ||
                      conteudoEditavel === selecionada.content
                    }
                  >
                    {salvandoConteudo ? "Salvando…" : "Salvar nova versão"}
                  </Button>
                  {aprovadaOuExportada && (
                    <span className="text-xs text-muted-foreground">
                      Edição bloqueada pelo estado do servidor.
                    </span>
                  )}
                </div>
                {selecionada.citation_references?.length ? (
                  <div className="rounded-lg border p-3 space-y-2">
                    <h4 className="text-sm font-medium">Referências da minuta</h4>
                    <ul className="space-y-2 text-sm">
                      {selecionada.citation_references.map((reference) => (
                        <li key={reference.id} className="flex flex-wrap items-center gap-2">
                          <span>{reference.label}</span>
                          <Badge variant="outline">{reference.state}</Badge>
                          <span className="text-muted-foreground">
                            {reference.source}, p. {reference.page}
                            {reference.version ? `, v. ${reference.version}` : ""}
                          </span>
                          {reference.pagina_url ? (
                            <a
                              href={reference.pagina_url}
                              className="text-primary underline underline-offset-2"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Abrir página citada
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Página não disponível
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Nenhuma referência clicável foi informada pelo servidor.
                  </p>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <History className="h-4 w-4" /> Comparação de versões
                </h3>
                {versoes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhuma versão anterior gravada para esta minuta.
                  </p>
                ) : versoes.length === 1 ? (
                  <p className="text-sm text-muted-foreground">
                    Apenas a versão {versoes[0]?.version ?? NAO_INFORMADO} existe; não há o que
                    comparar.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium">Versão base</label>
                        <Select
                          value={String(versaoA ?? "")}
                          onValueChange={(v) => setVersaoA(Number(v))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {versoes.map((v) => (
                              <SelectItem key={v.version} value={String(v.version)}>
                                v{v.version}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium">Versão comparada</label>
                        <Select
                          value={String(versaoB ?? "")}
                          onValueChange={(v) => setVersaoB(Number(v))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {versoes.map((v) => (
                              <SelectItem key={v.version} value={String(v.version)}>
                                v{v.version}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {diff ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-md border p-2">
                          <p className="font-medium mb-1">Removidas ({diff.removidas.length})</p>
                          <div className="max-h-40 overflow-y-auto space-y-0.5 text-muted-foreground">
                            {diff.removidas.map((l, i) => (
                              <div key={i} className="line-through">
                                {l || " "}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="rounded-md border p-2">
                          <p className="font-medium mb-1">
                            Adicionadas ({diff.adicionadas.length})
                          </p>
                          <div className="max-h-40 overflow-y-auto space-y-0.5">
                            {diff.adicionadas.map((l, i) => (
                              <div key={i}>{l || " "}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Selecione duas versões diferentes para comparar.
                      </p>
                    )}
                  </div>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Decisão humana
                </h3>
                <p className="text-xs text-muted-foreground">
                  Advogado/OAB, teses, instrução e alçada em reais são enviados ao servidor, que
                  valida sessão, alçada, hash e MFA. O desafio MFA e o hash canônico não são
                  digitados nesta tela; ambos devem ser emitidos ou confirmados pelo servidor.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Advogado</label>
                    <Input
                      value={decisao.advogado}
                      onChange={(e) => setDecisao({ ...decisao, advogado: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">OAB</label>
                    <Input
                      value={decisao.oab}
                      onChange={(e) => setDecisao({ ...decisao, oab: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Alçada em reais</label>
                    <Input
                      value={decisao.alcada_reais}
                      onChange={(e) => setDecisao({ ...decisao, alcada_reais: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Versão da política</label>
                    <Input
                      value={decisao.versao_politica}
                      onChange={(e) => setDecisao({ ...decisao, versao_politica: e.target.value })}
                    />
                  </div>
                </div>
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                  MFA, sessão, dispositivo, timestamp e hash da versão são evidências emitidas pelo
                  serviço autorizado. Sem esses campos na resposta, a tela não exibe aprovação como
                  concluída.
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Teses</label>
                  <Textarea
                    value={decisao.teses}
                    onChange={(e) => setDecisao({ ...decisao, teses: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Instrução</label>
                  <Textarea
                    value={decisao.instrucao}
                    onChange={(e) => setDecisao({ ...decisao, instrucao: e.target.value })}
                  />
                </div>
                <Button onClick={() => void enviarDecisao()} disabled={decisaoEnviando}>
                  Enviar decisão ao servidor
                </Button>
                {decisaoMsg && <p className="text-sm">{decisaoMsg}</p>}
              </section>

              <section className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Manifesto da versão
                </h3>
                <p className="text-xs text-muted-foreground">
                  Modelos, prompts, fontes, aceites, liberações e trilha são emitidos pelo serviço
                  autorizado.
                </p>
                <Button variant="outline" onClick={() => void carregarManifesto()}>
                  Consultar manifesto
                </Button>
                {manifestoMsg && <p className="text-sm text-muted-foreground">{manifestoMsg}</p>}
                {manifesto && (
                  <div className="rounded-md border p-3 text-xs space-y-1">
                    <div>Versão: {manifesto.versao ?? NAO_INFORMADO}</div>
                    <div>Hash canônico: {manifesto.hash_canonico ?? NAO_INFORMADO}</div>
                    <div>Modelos: {manifesto.modelos?.length ?? 0}</div>
                    <div>Prompts: {manifesto.prompts?.length ?? 0}</div>
                    <div>Fontes: {manifesto.fontes?.length ?? 0}</div>
                    <div>Aceites: {manifesto.aceites?.length ?? 0}</div>
                    <div>Liberações: {manifesto.liberacoes?.length ?? 0}</div>
                    <div>
                      Trilha: {manifesto.trilha ? JSON.stringify(manifesto.trilha) : NAO_INFORMADO}
                    </div>
                  </div>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileDown className="h-4 w-4" /> Ações
                </h3>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={() => void solicitarNovaRevisao()}
                    disabled={acaoCarregando}
                  >
                    Solicitar nova revisão (invalida aprovação)
                  </Button>
                  <Button
                    onClick={() => void exportarDocx()}
                    disabled={acaoCarregando || !exportacaoLiberada}
                  >
                    Exportar DOCX
                  </Button>
                </div>
                {!exportacaoLiberada && (
                  <p className="text-xs text-muted-foreground">
                    A exportação só é oferecida para minuta aprovada pelo servidor, com citações
                    liberadas e sem assinatura ou protocolo automático. Nenhum arquivo é gerado
                    localmente.
                  </p>
                )}
                {acaoMsg && <p className="text-sm">{acaoMsg}</p>}
              </section>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetalheAberto(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
