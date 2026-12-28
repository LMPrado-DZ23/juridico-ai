import { useEffect, useId, useRef, useState } from "react";
import { ZodError } from "zod";
import { ApiClientError } from "@/services/api-client";
import { EvidenceViews } from "./EvidenceViews";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, FileSearch, Loader2, Scale, ShieldAlert } from "lucide-react";
import {
  parseEvidenceMatrix,
  parseEvidenceSearch,
  parseEvidenceValidation,
  type EvidenceConnection,
} from "../contracts/evidence-connection";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { type EstadoCitacao, type ResultadoPesquisa } from "../contracts/evidence-matrix";
import {
  efeitoExportacao,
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

function varianteDoEfeito(
  efeito: EfeitoExportacao,
): "default" | "secondary" | "destructive" | "outline" {
  if (efeito === "permite") return "default";
  if (efeito === "alerta") return "secondary";
  if (efeito === "bloqueia") return "destructive";
  return "outline";
}

function mensagemDoErro(erro: unknown): string {
  if (erro instanceof ZodError)
    return "O serviço retornou uma resposta inválida. Tente novamente mais tarde.";
  if (erro instanceof ApiClientError) {
    if (erro.kind === "forbidden") return "Você não tem permissão para consultar estes dados.";
    if (erro.kind === "unauthorized" || erro.kind === "expired")
      return "Sua sessão expirou. Entre novamente.";
    if (erro.kind === "offline")
      return "Sem conexão com o serviço. Tente novamente quando estiver online.";
    if (erro.kind === "not_found") return "O recurso solicitado não está disponível.";
  }
  return "Não foi possível concluir a consulta. Tente novamente mais tarde.";
}

function BlocoIndisponivel({
  titulo,
  erro,
  mensagem,
}: {
  titulo: string;
  erro?: unknown;
  mensagem?: string;
}) {
  return (
    <div
      role="status"
      className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground"
    >
      <AlertTriangle className="mx-auto mb-2 h-6 w-6 opacity-60" aria-hidden="true" />
      <p className="font-medium text-foreground">{titulo}</p>
      <p className="mt-1">{mensagem ?? mensagemDoErro(erro)}</p>
      <p className="mt-2 text-xs">
        Nenhum dado é exibido sem retorno do servidor. Contrato esperado em
        docs/BACKEND_PENDENCIAS.md.
      </p>
    </div>
  );
}

function EvidenceHeading() {
  return (
    <div className="border-b border-border pb-4">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
        Evidência / fundamentação
      </h2>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
        Relação revisável entre alegações, provas e citações. O servidor define os estados; a tela
        não transforma ausência de fonte em confirmação.
      </p>
    </div>
  );
}

export function EvidenceMatrixTab({
  processId,
  connection,
}: {
  processId: string;
  connection?: EvidenceConnection;
}) {
  return (
    <div className="space-y-6">
      <EvidenceHeading />
      {!connection ? (
        <BlocoIndisponivel
          titulo="Matriz indisponível"
          mensagem="A integração ainda não está disponível. Nenhuma consulta foi iniciada."
        />
      ) : connection.processId !== processId || !connection.scopeKey.trim() ? (
        <BlocoIndisponivel
          titulo="Escopo divergente"
          mensagem="A conexão não corresponde ao caso ou à sessão autorizada. Nenhuma consulta foi iniciada."
        />
      ) : (
        <EvidenceMatrixIntegration
          key={`${connection.scopeKey}:${processId}`}
          processId={processId}
          connection={connection}
        />
      )}
    </div>
  );
}

function EvidenceMatrixIntegration({
  processId,
  connection,
}: {
  processId: string;
  connection: EvidenceConnection;
}) {
  const online = useOnlineStatus();
  const hadFocus = useRef(false);
  const offlineStatus = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!online && hadFocus.current && document.activeElement === document.body) {
      offlineStatus.current?.focus();
    }
  }, [online]);
  const [showAngles, setShowAngles] = useState(false);
  const [visitedAngles, setVisitedAngles] = useState(false);
  const viewsId = useId();
  const matriz = useQuery({
    queryKey: ["matriz-provas", connection.scopeKey, processId],
    queryFn: async () => parseEvidenceMatrix(await connection.load(processId)),
    retry: false,
    enabled: online,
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
  const [validando, setValidando] = useState(false);
  const validationVersion = useRef(0);
  const [erroValidacao, setErroValidacao] = useState<string | null>(null);

  const [filtros, setFiltros] = useState({
    q: "",
    tribunal: "",
    data: "",
    vigencia: "",
    fonte: "",
  });
  const [pesquisa, setPesquisa] = useState<ResultadoPesquisa[] | null>(null);
  const [pesquisando, setPesquisando] = useState(false);
  const [erroPesquisa, setErroPesquisa] = useState<string | null>(null);

  useEffect(
    () => () => {
      validationVersion.current += 1;
    },
    [],
  );

  function updateCitacao(field: keyof typeof citacao, value: string) {
    validationVersion.current += 1;
    setCitacao((previous) => ({ ...previous, [field]: value }));
    setValidacao(null);
    setErroValidacao(null);
    setValidando(false);
  }

  const validarCitacao = async () => {
    if (
      !online ||
      !connection.validate ||
      validando ||
      !citacao.fonte.trim() ||
      !citacao.trecho.trim()
    )
      return;
    setValidando(true);
    const version = ++validationVersion.current;
    setErroValidacao(null);
    setValidacao(null);
    try {
      const resultado = parseEvidenceValidation(
        await connection.validate(processId, {
          fonte: citacao.fonte,
          pagina: citacao.pagina ? Number(citacao.pagina) : null,
          versao: citacao.versao || null,
          trecho: citacao.trecho,
          natureza: citacao.natureza,
          data_referencia: citacao.dataReferencia || null,
        }),
      );
      if (version === validationVersion.current) setValidacao(resultado);
    } catch (erro) {
      if (version === validationVersion.current) setErroValidacao(mensagemDoErro(erro));
    } finally {
      if (version === validationVersion.current) setValidando(false);
    }
  };

  const pesquisar = async () => {
    if (!online || !connection.search || pesquisando) return;
    setPesquisando(true);
    setErroPesquisa(null);
    setPesquisa(null);
    try {
      const resultado = parseEvidenceSearch(await connection.search(processId, filtros));
      setPesquisa(resultado.resultados ?? []);
    } catch (erro) {
      setErroPesquisa(mensagemDoErro(erro));
    } finally {
      setPesquisando(false);
    }
  };

  const citacoes = matriz.data?.citacoes ?? [];
  const estadoInventario = resolveInventoryStatus(
    matriz.data != null && Object.hasOwn(matriz.data, "autos_incompletos"),
    matriz.data?.autos_incompletos,
  );
  const portao = evaluateEvidenceExportGate(
    citacoes.map((citacao) => citacao.estado),
    estadoInventario,
  );

  // Não exponha dados em cache quando a conexão cair, mesmo após uma consulta bem-sucedida.
  if (!online) {
    return (
      <div
        ref={offlineStatus}
        tabIndex={-1}
        className="focus-visible:outline-2 focus-visible:outline-primary"
      >
        <BlocoIndisponivel
          titulo="Matriz indisponível offline"
          mensagem="Sem conexão. Novas consultas e validações estão indisponíveis."
        />
      </div>
    );
  }

  return (
    <div
      className="space-y-6"
      onFocusCapture={() => {
        hadFocus.current = true;
      }}
      onBlurCapture={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          hadFocus.current = false;
      }}
    >
      {matriz.data?.autos_incompletos ? (
        <div
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
          role="status"
        >
          {matriz.data.autos_incompletos}
        </div>
      ) : null}

      {matriz.data && online && (
        <div className="space-y-3">
          <Button
            variant="outline"
            type="button"
            aria-expanded={showAngles}
            aria-controls={viewsId}
            onClick={() => {
              setVisitedAngles(true);
              setShowAngles((previous) => !previous);
            }}
          >
            Explorar relações por estado
          </Button>
          <div id={viewsId} hidden={!showAngles}>
            {visitedAngles && (
              <EvidenceViews
                processId={processId}
                snapshot={{ processId, matrix: matriz.data }}
                initialView="angulos"
              />
            )}
          </div>
        </div>
      )}

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Scale className="h-4 w-4 text-primary" aria-hidden="true" /> Matriz alegação × prova
          </CardTitle>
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

          {!online ? null : matriz.isLoading ? (
            <div
              className="flex items-center gap-2 py-8 text-sm text-muted-foreground"
              role="status"
            >
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Carregando matriz…
            </div>
          ) : matriz.isError ? (
            <BlocoIndisponivel titulo="Matriz indisponível" erro={matriz.error} />
          ) : !matriz.data ||
            matriz.data.alegacoes.length === 0 ||
            matriz.data.provas.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhuma alegação ou prova classificada para este processo.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border-b p-2 text-left">Alegação</th>
                    {matriz.data.provas.map((prova) => (
                      <th key={prova.id} className="border-b p-2 text-left">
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
                  {matriz.data.alegacoes.map((alegacao) => (
                    <tr key={alegacao.id}>
                      <th scope="row" className="border-b p-2 text-left font-medium">
                        {alegacao.texto}
                      </th>
                      {matriz.data!.provas.map((prova) => {
                        const celula = matriz.data!.celulas.find(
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

          {matriz.data?.escopo_busca ? (
            <p className="text-xs text-muted-foreground">
              Escopo efetivo da busca: {matriz.data.escopo_busca}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShieldAlert className="h-4 w-4 text-primary" aria-hidden="true" /> Citações e portão de
            exportação
          </CardTitle>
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
                <Badge variant={varianteDoEfeito(item.efeito)}>{item.rotulo}</Badge>
                <p className="mt-1 text-xs text-muted-foreground">{item.descricao}</p>
              </div>
            ))}
          </div>

          {citacoes.length > 0 ? (
            <div className="space-y-2">
              {citacoes.map((item) => (
                <div key={item.id} className="rounded-md border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={varianteDoEfeito(efeitoExportacao(item.estado))}>
                      {item.estado}
                    </Badge>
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
            {portao.canExport ? <p>Nenhuma condição bloqueante nas citações retornadas.</p> : null}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <CardTitle className="text-sm">Validar citação (RQ-05)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          {!connection.validate ? (
            <p role="status">Validação de citações indisponível. Nenhuma validação foi iniciada.</p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium">
                  Fonte da citação
                  <Input
                    placeholder="Fonte (ex.: acórdão, artigo, página dos autos)"
                    value={citacao.fonte}
                    onChange={(e) => updateCitacao("fonte", e.target.value)}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Página
                  <Input
                    placeholder="Página"
                    inputMode="numeric"
                    value={citacao.pagina}
                    onChange={(e) => updateCitacao("pagina", e.target.value)}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Versão
                  <Input
                    placeholder="Versão"
                    value={citacao.versao}
                    onChange={(e) => updateCitacao("versao", e.target.value)}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Data de referência
                  <Input
                    type="date"
                    value={citacao.dataReferencia}
                    onChange={(e) => updateCitacao("dataReferencia", e.target.value)}
                  />
                </label>
              </div>
              <label className="grid gap-1 text-sm font-medium">
                Natureza do direito
                <select
                  value={citacao.natureza}
                  onChange={(e) => updateCitacao("natureza", e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="material">Direito material — data dos fatos</option>
                  <option value="processual">Direito processual — data do ato</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm font-medium">
                Trecho citado
                <Textarea
                  placeholder="Trecho citado"
                  value={citacao.trecho}
                  onChange={(e) => updateCitacao("trecho", e.target.value)}
                />
              </label>
              <Button
                size="sm"
                className="rounded-md"
                onClick={validarCitacao}
                disabled={!online || validando || !citacao.fonte.trim() || !citacao.trecho.trim()}
              >
                {validando ? "Validando…" : "Enviar ao validador"}
              </Button>
              {erroValidacao ? (
                <BlocoIndisponivel titulo="Validador indisponível" mensagem={erroValidacao} />
              ) : null}
              {validacao ? (
                <div className="rounded-md border p-3 text-sm" role="status">
                  <Badge variant={varianteDoEfeito(efeitoExportacao(validacao.estado))}>
                    {validacao.estado}
                  </Badge>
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
            </>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-md shadow-none">
        <CardHeader className="border-b bg-muted/10 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <FileSearch className="h-4 w-4 text-primary" aria-hidden="true" /> Pesquisa autorizada
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          {!connection.search ? (
            <p role="status">Pesquisa indisponível. Nenhuma busca foi iniciada.</p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium">
                  Termo de busca
                  <Input
                    placeholder="Termo de busca"
                    value={filtros.q}
                    onChange={(e) => setFiltros((p) => ({ ...p, q: e.target.value }))}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Tribunal
                  <Input
                    placeholder="Tribunal"
                    value={filtros.tribunal}
                    onChange={(e) => setFiltros((p) => ({ ...p, tribunal: e.target.value }))}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Data da busca
                  <Input
                    type="date"
                    value={filtros.data}
                    onChange={(e) => setFiltros((p) => ({ ...p, data: e.target.value }))}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Vigência
                  <Input
                    placeholder="Vigência"
                    value={filtros.vigencia}
                    onChange={(e) => setFiltros((p) => ({ ...p, vigencia: e.target.value }))}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  Fonte da pesquisa
                  <Input
                    placeholder="Fonte"
                    value={filtros.fonte}
                    onChange={(e) => setFiltros((p) => ({ ...p, fonte: e.target.value }))}
                  />
                </label>
              </div>
              <Button
                size="sm"
                className="rounded-md"
                onClick={pesquisar}
                disabled={!online || pesquisando}
              >
                {pesquisando ? "Buscando…" : "Buscar"}
              </Button>
              <p className="text-xs text-muted-foreground">
                O DataJud público fornece metadados, sem garantia de inteiro teor.
              </p>
              {erroPesquisa ? (
                <BlocoIndisponivel titulo="Pesquisa indisponível" mensagem={erroPesquisa} />
              ) : null}
              {pesquisa && pesquisa.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Nenhum resultado para os filtros informados.
                </p>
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
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
