import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SemanticSeal } from "@/components/legal-visual/SemanticSeal";
import { PageState } from "@/components/legal-visual/PageState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, FileSearch, Scale, ShieldAlert } from "lucide-react";
import { ApiClientError, apiRequest } from "@/services/api-client";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { origemDoServico } from "@/components/feedback/online-feature-path";
import {
  MatrizPayloadSchema,
  PesquisaResponseSchema,
  ValidatorResultSchema,
  type EstadoCitacao,
  type ResultadoPesquisa,
} from "../contracts/evidence-matrix";
import {
  evaluateEvidenceExportGate,
  resolveInventoryStatus,
  type EfeitoExportacao,
} from "../services/evidence-export-gate";

export type EstadoMatriz = "documentado" | "alegado" | "inferido" | "contraditorio" | "ausente";

const ESTADOS_MATRIZ: { valor: EstadoMatriz; rotulo: string; descricao: string }[] = [
  {
    valor: "documentado",
    rotulo: "Documentado",
    descricao: "A prova está nos autos, com fonte, página e versão.",
  },
  {
    valor: "alegado",
    rotulo: "Alegado",
    descricao: "A parte afirma, sem documento que sustente nos autos.",
  },
  {
    valor: "inferido",
    rotulo: "Inferido",
    descricao: "Dedução a partir de outros elementos; exige justificativa revisável.",
  },
  {
    valor: "contraditorio",
    rotulo: "Contraditório",
    descricao: "Há elemento nos autos que contraria a alegação.",
  },
  { valor: "ausente", rotulo: "Ausente", descricao: "Não há prova nem alegação sobre o ponto." },
];

const ESTADOS_CITACAO: {
  valor: EstadoCitacao;
  rotulo: string;
  efeito: EfeitoExportacao;
  descricao: string;
}[] = [
  {
    valor: "CONFIRMADA",
    rotulo: "CONFIRMADA",
    efeito: "permite",
    descricao: "Existência, vigência, página e trecho conferidos pelo validador.",
  },
  {
    valor: "SUBSTITUÍVEL",
    rotulo: "SUBSTITUÍVEL",
    efeito: "alerta",
    descricao: "Permite exportar com alerta e sugestão de substituição.",
  },
  {
    valor: "FORÇADA",
    rotulo: "FORÇADA",
    efeito: "bloqueia",
    descricao: "Bloqueia até remoção ou substituição.",
  },
  {
    valor: "INEXISTENTE",
    rotulo: "INEXISTENTE",
    efeito: "bloqueia",
    descricao: "Bloqueia até remoção ou substituição.",
  },
  {
    valor: "REVOGADA",
    rotulo: "REVOGADA",
    efeito: "bloqueia",
    descricao: "Bloqueia até remoção ou substituição.",
  },
  {
    valor: "CONTRADITÓRIA",
    rotulo: "CONTRADITÓRIA",
    efeito: "bloqueia",
    descricao: "Bloqueia até remoção ou substituição.",
  },
  {
    valor: "INDISPONÍVEL",
    rotulo: "INDISPONÍVEL",
    efeito: "bloqueia_com_liberacao",
    descricao:
      "Bloqueia por padrão; exige liberação humana com justificativa, MFA novo e manifesto.",
  },
  {
    valor: "NÃO CONFIRMADA",
    rotulo: "NÃO CONFIRMADA",
    efeito: "bloqueia_com_liberacao",
    descricao: "Em dúvida o validador marca NÃO CONFIRMADA com motivo; exige liberação humana.",
  },
];

function EstadoColecao({
  mensagem,
  itens = [],
}: {
  mensagem: string;
  itens?: { id: string; texto: string }[];
}) {
  return (
    <div
      className="space-y-3 rounded-lg border border-dashed border-border bg-muted/20 p-4 text-sm"
      role="status"
    >
      <p className="font-medium text-muted-foreground">{mensagem}</p>
      {itens.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-foreground">
          {itens.map((item) => (
            <li key={item.id}>{item.texto}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BlocoIndisponivel({
  titulo,
  erro,
  mensagemPersonalizada,
  onRetry,
}: {
  titulo: string;
  erro: unknown;
  mensagemPersonalizada?: string;
  onRetry?: () => void;
}) {
  const semPermissao = erro instanceof ApiClientError && erro.kind === "forbidden";
  const sessaoExpirada = erro instanceof ApiClientError && erro.kind === "unauthorized";
  const mensagem =
    mensagemPersonalizada ??
    (semPermissao
      ? "Você não tem permissão para consultar estes dados."
      : sessaoExpirada
        ? "Sua sessão precisa ser renovada. Entre novamente."
        : undefined) ??
    (erro instanceof ApiClientError && erro.kind === "offline"
      ? "Não foi possível conectar ao serviço. Tente novamente."
      : erro
        ? "Não foi possível consultar os dados. Tente novamente."
        : "Sem resposta do servidor.");
  return (
    <div
      role={semPermissao || sessaoExpirada ? "alert" : "status"}
      className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground"
    >
      <AlertTriangle className="mx-auto mb-2 h-6 w-6 opacity-60" aria-hidden="true" />
      <p className="font-medium text-foreground">{titulo}</p>
      {(semPermissao || sessaoExpirada) && (
        <p className="mt-1 font-medium">
          {semPermissao ? "Acesso não permitido" : "Sessão expirada"}
        </p>
      )}
      <p className="mt-1">{mensagem}</p>
      {onRetry && !semPermissao && !sessaoExpirada && (
        <Button type="button" variant="outline" className="mt-3" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
      {!mensagemPersonalizada && !semPermissao && !sessaoExpirada && (
        <p className="mt-2 text-xs">
          Nenhum dado é exibido sem retorno do servidor. Tente atualizar quando o serviço estiver
          disponível.
        </p>
      )}
    </div>
  );
}

export function EvidenceMatrixTab({ processId }: { processId: string }) {
  return <EvidenceMatrixContent key={processId} processId={processId} />;
}

function EvidenceMatrixContent({ processId }: { processId: string }) {
  const fieldId = useId();
  const redeOnline = useOnlineStatus();
  const baseConfigurada = import.meta.env.VITE_API_BASE_URL?.trim();
  const origem = origemDoServico(
    baseConfigurada,
    typeof window === "undefined" ? undefined : window.location.origin,
  );
  const configuracaoInvalida = Boolean(baseConfigurada && origem === "indeterminada");
  const podeTentarConsulta = !configuracaoInvalida && (redeOnline || origem === "loopback");
  const matriz = useQuery({
    queryKey: ["matriz-provas", processId],
    queryFn: () =>
      apiRequest(`/api/v1/processos/${encodeURIComponent(processId)}/matriz-provas`, {
        schema: MatrizPayloadSchema,
      }),
    retry: false,
    enabled: podeTentarConsulta,
    networkMode: origem === "loopback" ? "always" : "online",
  });

  const [citacao, setCitacao] = useState({
    fonte: "",
    pagina: "",
    versao: "",
    trecho: "",
    natureza: "material",
    dataReferencia: "",
  });
  const [validacao, setValidacao] = useState<{
    estado: EstadoCitacao;
    motivo?: string | null;
    checks?: Record<string, string>;
  } | null>(null);
  const validationRevision = useRef(0);
  const searchRevision = useRef(0);
  const validationRequest = useRef(0);
  const searchRequest = useRef(0);
  const [validando, setValidando] = useState(false);
  const [erroValidacao, setErroValidacao] = useState<unknown>(null);

  const [filtros, setFiltros] = useState({
    q: "",
    tribunal: "",
    data: "",
    vigencia: "",
    fonte: "",
  });
  const [pesquisa, setPesquisa] = useState<ResultadoPesquisa[] | null>(null);
  const [pesquisando, setPesquisando] = useState(false);
  const [erroPesquisa, setErroPesquisa] = useState<unknown>(null);

  useEffect(() => {
    if (!podeTentarConsulta) {
      validationRevision.current += 1;
      searchRevision.current += 1;
      validationRequest.current += 1;
      searchRequest.current += 1;
      setValidando(false);
      setPesquisando(false);
      setValidacao(null);
      setPesquisa(null);
      setErroValidacao(null);
      setErroPesquisa(null);
    }
  }, [podeTentarConsulta]);

  function changeCitation(update: (previous: typeof citacao) => typeof citacao) {
    validationRevision.current += 1;
    setCitacao(update);
    setValidacao(null);
    setErroValidacao(null);
  }

  function changeFilters(update: (previous: typeof filtros) => typeof filtros) {
    searchRevision.current += 1;
    setFiltros(update);
    setPesquisa(null);
    setErroPesquisa(null);
  }

  const validarCitacao = async () => {
    const revision = validationRevision.current;
    const request = ++validationRequest.current;
    setValidando(true);
    setErroValidacao(null);
    setValidacao(null);
    try {
      const resultado = await apiRequest("/api/v1/citacoes/validar", {
        method: "POST",
        schema: ValidatorResultSchema,
        body: {
          process_id: processId,
          fonte: citacao.fonte,
          pagina: citacao.pagina ? Number(citacao.pagina) : null,
          versao: citacao.versao || null,
          trecho: citacao.trecho,
          natureza: citacao.natureza,
          data_referencia: citacao.dataReferencia || null,
        },
      });
      if (revision === validationRevision.current) setValidacao(resultado);
    } catch (erro) {
      if (revision === validationRevision.current)
        setErroValidacao(erro instanceof Error ? erro : new Error("Validador indisponível."));
    } finally {
      if (request === validationRequest.current) setValidando(false);
    }
  };

  const pesquisar = async () => {
    const revision = searchRevision.current;
    const request = ++searchRequest.current;
    setPesquisando(true);
    setErroPesquisa(null);
    setPesquisa(null);
    try {
      const params = new URLSearchParams({ process_id: processId });
      if (filtros.q) params.set("q", filtros.q);
      if (filtros.tribunal) params.set("tribunal", filtros.tribunal);
      if (filtros.data) params.set("data", filtros.data);
      if (filtros.vigencia) params.set("vigencia", filtros.vigencia);
      if (filtros.fonte) params.set("fonte", filtros.fonte);
      const resultado = await apiRequest(`/api/v1/pesquisa?${params.toString()}`, {
        schema: PesquisaResponseSchema,
      });
      if (revision === searchRevision.current) setPesquisa(resultado.resultados ?? []);
    } catch (erro) {
      if (revision === searchRevision.current)
        setErroPesquisa(erro instanceof Error ? erro : new Error("Pesquisa indisponível."));
    } finally {
      if (request === searchRequest.current) setPesquisando(false);
    }
  };

  // Cache não confirma o estado atual durante falha, desconexão ou atualização.
  const dados =
    podeTentarConsulta && !matriz.isError && !matriz.isFetching ? matriz.data : undefined;
  const citacoes = dados?.citacoes ?? [];
  const estadoInventario = resolveInventoryStatus(
    dados != null && Object.hasOwn(dados, "autos_incompletos"),
    dados?.autos_incompletos,
  );
  const portao = evaluateEvidenceExportGate(
    citacoes.map((citacao) => citacao.estado),
    estadoInventario,
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Evidência / fundamentação
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
          Relação revisável entre alegações, provas e citações. O servidor define os estados; a tela
          não transforma ausência de fonte em confirmação.
        </p>
      </div>
      {configuracaoInvalida ? (
        <BlocoIndisponivel
          titulo="Serviço de consulta indisponível"
          erro={null}
          mensagemPersonalizada="A configuração do serviço de consulta é inválida. Procure a administração do sistema."
        />
      ) : !podeTentarConsulta ? (
        <BlocoIndisponivel
          titulo="Matriz indisponível sem conexão"
          erro={null}
          mensagemPersonalizada="A conexão está indisponível. Nenhuma consulta foi iniciada."
        />
      ) : null}
      {dados?.autos_incompletos ? (
        <div
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
          role="status"
        >
          {dados.autos_incompletos}
        </div>
      ) : null}

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <h3 className="flex items-center gap-2 text-sm">
            <Scale className="h-4 w-4 text-primary" aria-hidden="true" /> Matriz alegação × prova
          </h3>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <p className="text-xs text-muted-foreground">
            A classificação das peças precede qualquer chamada de IA. Cada célula traz justificativa
            revisável, fonte, página e versão.
          </p>
          <div className="flex flex-wrap gap-2">
            {ESTADOS_MATRIZ.map((item) => (
              <Badge key={item.valor} variant="outline" title={item.descricao}>
                {item.rotulo}
              </Badge>
            ))}
          </div>

          {!podeTentarConsulta ? null : matriz.isPending || matriz.isFetching ? (
            <PageState kind="loading" title="Carregando matriz…" />
          ) : matriz.isError ? (
            <BlocoIndisponivel
              titulo="Matriz indisponível"
              erro={matriz.error}
              onRetry={() => void matriz.refetch()}
            />
          ) : !dados || (dados.alegacoes.length === 0 && dados.provas.length === 0) ? (
            <EstadoColecao mensagem="Nenhuma alegação ou prova classificada para este processo." />
          ) : dados.provas.length === 0 ? (
            <EstadoColecao
              mensagem="Nenhuma prova classificada para estas alegações."
              itens={dados.alegacoes}
            />
          ) : dados.alegacoes.length === 0 ? (
            <EstadoColecao
              mensagem="Nenhuma alegação classificada para estas provas."
              itens={dados.provas.map((prova) => ({ id: prova.id, texto: prova.titulo }))}
            />
          ) : (
            <div
              className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring"
              tabIndex={0}
              role="region"
              aria-label="Área rolável da matriz de alegações e provas"
            >
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">Matriz de alegações e provas</caption>
                <thead>
                  <tr>
                    <th scope="col" className="border-b p-2 text-left">
                      Alegação
                    </th>
                    {dados.provas.map((prova) => (
                      <th scope="col" key={prova.id} className="border-b p-2 text-left">
                        {prova.titulo}
                        {prova.peca ? (
                          <span className="block text-xs font-normal text-muted-foreground">
                            {prova.peca}
                          </span>
                        ) : null}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dados.alegacoes.map((alegacao) => (
                    <tr key={alegacao.id}>
                      <th scope="row" className="border-b p-2 text-left font-medium">
                        {alegacao.texto}
                      </th>
                      {dados!.provas.map((prova) => {
                        const celula = dados!.celulas.find(
                          (c) => c.alegacao_id === alegacao.id && c.prova_id === prova.id,
                        );
                        return (
                          <td key={prova.id} className="border-b p-2 align-top">
                            {celula ? (
                              <div className="space-y-1">
                                <Badge variant="secondary">
                                  {ESTADOS_MATRIZ.find((e) => e.valor === celula.estado)?.rotulo ??
                                    celula.estado}
                                </Badge>
                                {celula.justificativa ? (
                                  <p className="text-xs">{celula.justificativa}</p>
                                ) : null}
                                <p className="text-[11px] text-muted-foreground">
                                  {celula.fonte ?? "Fonte não informada"}
                                  {celula.pagina != null ? ` · p. ${celula.pagina}` : ""}
                                  {celula.versao ? ` · v. ${celula.versao}` : ""}
                                </p>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {dados?.escopo_busca ? (
            <p className="text-xs text-muted-foreground">
              Escopo efetivo da busca: {dados.escopo_busca}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <h3 className="flex items-center gap-2 text-sm">
            <ShieldAlert className="h-4 w-4 text-primary" aria-hidden="true" /> Citações e portão de
            exportação
          </h3>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <p className="text-xs text-muted-foreground">
            O estado é escrito pelo validador, nunca pelo modelo nem por esta tela. RQ-05 confere
            existência, vigência, página e trecho; RQ-05b trata pertinência semântica com revisão
            humana.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {ESTADOS_CITACAO.map((item) => (
              <div key={item.valor} className="rounded-md border p-2">
                <SemanticSeal state={item.valor} />
                <p className="mt-1 text-xs text-muted-foreground">{item.descricao}</p>
              </div>
            ))}
          </div>

          {!dados || dados.citacoes === undefined ? (
            <p role="status" className="text-xs text-muted-foreground">
              Citações ainda não informadas pelo serviço. O estado de exportação não foi confirmado.
            </p>
          ) : citacoes.length > 0 ? (
            <div className="space-y-2">
              {citacoes.map((item) => (
                <div key={item.id} className="rounded-md border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <SemanticSeal state={item.estado} />
                    <span className="text-xs text-muted-foreground">
                      {item.fonte ?? "Fonte não informada"}
                      {item.pagina != null ? ` · p. ${item.pagina}` : ""}
                      {item.versao ? ` · v. ${item.versao}` : ""}
                    </span>
                  </div>
                  <p className="mt-1">{item.texto}</p>
                  {item.motivo ? (
                    <p className="mt-1 text-xs text-muted-foreground">Motivo: {item.motivo}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Nenhuma citação retornada pelo servidor. Sem estado do validador, a aprovação não é
              liberada por esta tela.
            </p>
          )}
          {dados && (
            <div className="space-y-1 text-xs font-medium" role="status">
              {portao.inventoryStatus === "incompleto" ? (
                <p>Exportação bloqueada: o inventário informa autos incompletos.</p>
              ) : portao.inventoryStatus === "desconhecido" ? (
                <p>Exportação bloqueada: o servidor não confirmou o estado do inventário.</p>
              ) : null}
              {portao.citationStateMissing ? (
                <p>Exportação bloqueada: o validador não informou um estado de citação.</p>
              ) : null}
              {!portao.citationStateMissing && (portao.bloqueios > 0 || portao.releaseRequired) ? (
                <p>
                  Exportação bloqueada: {portao.bloqueios} condição(ões) exigem remoção ou
                  substituição e {portao.liberacoes} exigem liberação humana com justificativa, MFA
                  novo e manifesto.
                </p>
              ) : null}
              {portao.canExport ? (
                <p>Nenhuma condição bloqueante nas citações retornadas.</p>
              ) : null}
            </div>
          )}
          {!dados && (
            <p role="status">
              Estado de exportação não confirmado. Atualize a matriz antes de continuar.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <h3 className="text-sm">Validar citação (RQ-05)</h3>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor={`${fieldId}-fonte`} className="text-sm font-medium">
                Fonte da citação
              </label>
              <Input
                id={`${fieldId}-fonte`}
                placeholder="Ex.: acórdão, artigo, página dos autos"
                value={citacao.fonte}
                onChange={(e) => changeCitation((p) => ({ ...p, fonte: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${fieldId}-pagina`} className="text-sm font-medium">
                Página
              </label>
              <Input
                id={`${fieldId}-pagina`}
                inputMode="numeric"
                value={citacao.pagina}
                onChange={(e) => changeCitation((p) => ({ ...p, pagina: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${fieldId}-versao`} className="text-sm font-medium">
                Versão
              </label>
              <Input
                id={`${fieldId}-versao`}
                value={citacao.versao}
                onChange={(e) => changeCitation((p) => ({ ...p, versao: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${fieldId}-data`} className="text-sm font-medium">
                Data de referência
              </label>
              <Input
                id={`${fieldId}-data`}
                type="date"
                value={citacao.dataReferencia}
                onChange={(e) => changeCitation((p) => ({ ...p, dataReferencia: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor={`${fieldId}-natureza`} className="text-sm font-medium">
              Natureza do direito
            </label>
            <select
              id={`${fieldId}-natureza`}
              value={citacao.natureza}
              onChange={(e) => changeCitation((p) => ({ ...p, natureza: e.target.value }))}
              className="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="material">Direito material — data dos fatos</option>
              <option value="processual">Direito processual — data do ato</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor={`${fieldId}-trecho`} className="text-sm font-medium">
              Trecho
            </label>
            <Textarea
              id={`${fieldId}-trecho`}
              placeholder="Trecho citado"
              value={citacao.trecho}
              onChange={(e) => changeCitation((p) => ({ ...p, trecho: e.target.value }))}
            />
          </div>
          <Button
            size="sm"
            className="rounded-md"
            onClick={validarCitacao}
            disabled={
              !podeTentarConsulta || validando || !citacao.fonte.trim() || !citacao.trecho.trim()
            }
          >
            {validando ? "Validando…" : "Enviar ao validador"}
          </Button>
          {erroValidacao ? (
            <BlocoIndisponivel titulo="Validador indisponível" erro={erroValidacao} />
          ) : null}
          {validacao ? (
            <div className="rounded-md border p-3 text-sm" role="status">
              <SemanticSeal state={validacao.estado} />
              {validacao.motivo ? <p className="mt-1">Motivo: {validacao.motivo}</p> : null}
              {validacao.checks ? (
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {Object.entries(validacao.checks).map(([chave, valor]) => (
                    <li key={chave}>
                      {chave}: {valor}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <h3 className="flex items-center gap-2 text-sm">
            <FileSearch className="h-4 w-4 text-primary" aria-hidden="true" /> Pesquisa autorizada
          </h3>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              aria-label="Termo de busca"
              placeholder="Termo de busca"
              value={filtros.q}
              onChange={(e) => changeFilters((p) => ({ ...p, q: e.target.value }))}
            />
            <Input
              aria-label="Tribunal"
              placeholder="Tribunal"
              value={filtros.tribunal}
              onChange={(e) => changeFilters((p) => ({ ...p, tribunal: e.target.value }))}
            />
            <Input
              type="date"
              aria-label="Data"
              value={filtros.data}
              onChange={(e) => changeFilters((p) => ({ ...p, data: e.target.value }))}
            />
            <Input
              aria-label="Vigência"
              placeholder="Vigência"
              value={filtros.vigencia}
              onChange={(e) => changeFilters((p) => ({ ...p, vigencia: e.target.value }))}
            />
            <Input
              aria-label="Fonte"
              placeholder="Fonte"
              value={filtros.fonte}
              onChange={(e) => changeFilters((p) => ({ ...p, fonte: e.target.value }))}
            />
          </div>
          <Button
            size="sm"
            className="rounded-md"
            onClick={pesquisar}
            disabled={!podeTentarConsulta || pesquisando}
          >
            {pesquisando ? "Buscando…" : "Buscar"}
          </Button>
          <p className="text-xs text-muted-foreground">
            O DataJud público fornece metadados, sem garantia de inteiro teor.
          </p>
          {erroPesquisa ? (
            <BlocoIndisponivel titulo="Pesquisa indisponível" erro={erroPesquisa} />
          ) : null}
          {pesquisa && pesquisa.length === 0 ? (
            <PageState kind="empty" title="Nenhum resultado para os filtros informados." />
          ) : null}
          {pesquisa?.map((item) => (
            <div key={item.id} className="rounded-md border p-3 text-sm">
              <p className="font-medium">{item.titulo}</p>
              <p className="text-xs text-muted-foreground">
                {item.tribunal ?? "Tribunal não informado"}
                {item.data ? ` · ${item.data}` : ""}
                {item.vigencia ? ` · vigência: ${item.vigencia}` : ""}
                {item.fonte ? ` · fonte: ${item.fonte}` : ""}
              </p>
              {item.trecho ? <p className="mt-1 text-xs">{item.trecho}</p> : null}
              <p className="mt-1 text-[11px] text-muted-foreground">
                Cobertura: {item.cobertura ?? "não informada"} · Licença:{" "}
                {item.licenca ?? "não informada"} · Atualização:{" "}
                {item.atualizacao ?? "não informada"}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
