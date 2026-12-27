import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiClientError, apiRequest } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import { FileText, Lock, RefreshCw } from "lucide-react";
import { inventarioTemEvidencia } from "./inventory-integrity";

/**
 * Contrato somente leitura de GET /api/v1/casos/{case_id}/inventario.
 *
 * A tela não escolhe tenant, não cria inventário e não calcula dados ausentes.
 * Qualquer resposta fora do contrato é tratada como erro de integração.
 */
const Contagem = z.number().int().nonnegative();

const ArquivoInventarioSchema = z.object({
  nome: z.string().min(1),
  aceito: Contagem,
  enumerado: Contagem,
  falhou: Contagem,
  ilegivel: Contagem,
});

const PaginasInventarioSchema = z.object({
  pendente: Contagem,
  processando: Contagem,
  pronta: Contagem,
  falhou: Contagem,
  ilegivel: Contagem,
});

export const InventarioSchema = z
  .object({
    arquivos: z.array(ArquivoInventarioSchema),
    paginas: PaginasInventarioSchema,
    completude: z.object({
      arquivos_contabilizados: Contagem,
      arquivos_total: Contagem,
      paginas_contabilizadas: Contagem,
      paginas_total: Contagem,
    }),
  })
  .superRefine((inventario, ctx) => {
    const { arquivos, paginas, completude } = inventario;
    const estadosArquivoValidos = arquivos.every(
      (arquivo) => arquivo.aceito + arquivo.enumerado + arquivo.falhou + arquivo.ilegivel === 1,
    );
    const totalPaginas = Object.values(paginas).reduce(
      (total, quantidade) => total + quantidade,
      0,
    );
    const paginasContabilizadas = paginas.pronta + paginas.falhou + paginas.ilegivel;
    const arquivosTerminais = arquivos.reduce(
      (total, arquivo) => total + arquivo.falhou + arquivo.ilegivel,
      0,
    );
    const arquivosEnumerados = arquivos.reduce((total, arquivo) => total + arquivo.enumerado, 0);
    const enumeradosContabilizados = completude.arquivos_contabilizados - arquivosTerminais;

    // O servidor conta arquivos falhos/ilegíveis e enumerados com páginas todas terminais.
    // A resposta não associa páginas a arquivos, portanto só é possível validar limites.
    if (
      !estadosArquivoValidos ||
      completude.arquivos_total !== arquivos.length ||
      completude.paginas_total !== totalPaginas ||
      completude.paginas_contabilizadas !== paginasContabilizadas ||
      (arquivos.length === 0 && totalPaginas > 0) ||
      enumeradosContabilizados < 0 ||
      enumeradosContabilizados > arquivosEnumerados ||
      enumeradosContabilizados > paginasContabilizadas
    ) {
      ctx.addIssue({ code: "custom", message: "Contagens de inventário incompatíveis." });
    }
  });

type Inventario = z.infer<typeof InventarioSchema>;

async function buscarInventario(
  processId: string,
  userId: string | null,
  companyId: string | null,
  signal: AbortSignal,
): Promise<Inventario> {
  if (!userId || !companyId) throw new ApiClientError("unauthorized", "Sessão indisponível.");
  return apiRequest(`/api/v1/casos/${processId}/inventario`, {
    schema: InventarioSchema,
    signal,
    sensitive: true,
    expectedUserId: userId,
    headers: tenantPrecondition(companyId),
  });
}

function mensagemDoErro(error: unknown): { titulo: string; descricao: string } {
  if (error instanceof ApiClientError) {
    switch (error.kind) {
      case "forbidden":
        return {
          titulo: "Acesso ao inventário não permitido",
          descricao: "Sua sessão não tem permissão para consultar o inventário deste caso.",
        };
      case "offline":
        return {
          titulo: "Sem conexão com o serviço de inventário",
          descricao: "Não foi possível alcançar a API. Verifique a conexão e tente novamente.",
        };
      case "unavailable":
      case "server":
        return {
          titulo: "Inventário indisponível",
          descricao: "O serviço de inventário não está disponível neste momento.",
        };
      case "invalid_response":
        return {
          titulo: "Resposta de inventário inválida",
          descricao: "A API respondeu fora do contrato atual. Nenhuma contagem foi exibida.",
        };
      default:
        return { titulo: "Não foi possível consultar o inventário", descricao: error.message };
    }
  }

  return {
    titulo: "Não foi possível consultar o inventário",
    descricao:
      error instanceof Error ? error.message : "O serviço não retornou uma resposta válida.",
  };
}

function ContagemCard({
  label,
  contabilizados,
  total,
}: {
  label: string;
  contabilizados: number;
  total: number;
}) {
  const percentual = total > 0 ? Math.min(100, Math.round((contabilizados / total) * 100)) : null;

  return (
    <div
      className="rounded-md border bg-card p-4"
      aria-label={`Contagem de ${label.toLowerCase()}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        {percentual !== null && (
          <span className="text-xs font-medium text-primary" aria-label={`${percentual}%`}>
            {percentual}%
          </span>
        )}
      </div>
      <p className="mt-2 text-xl font-semibold tracking-tight">
        {contabilizados}{" "}
        <span className="text-sm font-normal text-muted-foreground">de {total}</span>
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`Completude de ${label.toLowerCase()}`}
        aria-valuemin={0}
        aria-valuemax={total || 1}
        aria-valuenow={contabilizados}
        aria-valuetext={percentual === null ? "não determinado" : `${percentual}%`}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${percentual === null ? 0 : percentual}%` }}
        />
      </div>
      <span className="mt-2 block text-xs text-muted-foreground">
        {percentual === null ? "Total não informado pelo servidor" : "contabilizado pelo servidor"}
      </span>
    </div>
  );
}

function assinarConexao(notificar: () => void) {
  window.addEventListener("online", notificar);
  window.addEventListener("offline", notificar);
  return () => {
    window.removeEventListener("online", notificar);
    window.removeEventListener("offline", notificar);
  };
}

export function InventoryTab({
  processId,
  userId,
  companyId,
}: {
  processId: string;
  userId: string | null;
  companyId: string | null;
}) {
  const conectado = useSyncExternalStore(
    assinarConexao,
    () => navigator.onLine,
    () => false,
  );
  const {
    data: resposta,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    isFetchedAfterMount,
    fetchStatus,
  } = useQuery({
    queryKey: ["inventario", userId, companyId, processId],
    enabled: Boolean(userId && companyId && conectado),
    queryFn: ({ signal }) => buscarInventario(processId, userId, companyId, signal),
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
  });

  // Uma atualização pode falhar mantendo a última resposta no cache da consulta.
  // Não exiba essa resposta após uma falha ou enquanto a consulta estiver pausada.
  const pausado = !conectado || fetchStatus === "paused";
  const autorizado = Boolean(userId && companyId);
  // O cache pode sobreviver ao logout e ao retorno com a mesma identidade.
  // Só apresente a resposta após uma consulta desta montagem ter sido concluída.
  const data = !autorizado || !isFetchedAfterMount || isError || pausado ? undefined : resposta;

  const erro = autorizado && !pausado && isError ? mensagemDoErro(error) : null;
  const temEvidencia = data ? inventarioTemEvidencia(data) : false;
  const paginasIncompletas = data
    ? data.paginas.pendente + data.paginas.processando + data.paginas.falhou + data.paginas.ilegivel
    : 0;
  const arquivosComFalha = data
    ? data.arquivos.reduce((total, arquivo) => total + arquivo.falhou, 0)
    : 0;
  const arquivosIlegiveis = data
    ? data.arquivos.reduce((total, arquivo) => total + arquivo.ilegivel, 0)
    : 0;
  const arquivosSemContabilizar = data
    ? Math.max(0, data.completude.arquivos_total - data.completude.arquivos_contabilizados)
    : 0;
  const paginasSemContabilizar = data
    ? Math.max(0, data.completude.paginas_total - data.completude.paginas_contabilizadas)
    : 0;
  const inventarioVazio = data?.arquivos.length === 0 && data.completude.paginas_total === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">Inventário por arquivo e por página</h2>
          <p className="text-sm text-muted-foreground">
            Dados somente leitura devolvidos pelo serviço de inventário. Contabilizado não significa
            legível.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void refetch()}
          disabled={isFetching || !autorizado || pausado}
          aria-label="Atualizar inventário"
        >
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          {isFetching ? "Atualizando…" : "Atualizar"}
        </Button>
      </div>

      {!autorizado && (
        <Alert role="status">
          <AlertTitle>Identidade indisponível</AlertTitle>
          <AlertDescription>Entre na empresa para consultar o inventário.</AlertDescription>
        </Alert>
      )}

      {autorizado && (isPending || !isFetchedAfterMount) && !pausado && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-3"
          aria-label="Consultando inventário"
        >
          <span className="sr-only">Consultando inventário…</span>
          <div aria-hidden="true" className="h-20 rounded-md bg-muted" />
          <div aria-hidden="true" className="h-32 rounded-md bg-muted" />
        </div>
      )}

      {autorizado && pausado && (
        <Alert role="status">
          <AlertTitle>Sem conexão com o serviço de inventário</AlertTitle>
          <AlertDescription>Verifique a conexão para consultar o inventário.</AlertDescription>
        </Alert>
      )}

      {erro && (
        <Alert role="alert">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>{erro.titulo}</AlertTitle>
          <AlertDescription>
            {erro.descricao} Os dados anteriores foram ocultados.
            {!(error instanceof ApiClientError && error.kind === "forbidden") && (
              <Button
                type="button"
                variant="outline"
                className="mt-3 block"
                disabled={isFetching}
                onClick={() => void refetch()}
              >
                Tentar novamente
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      {data && inventarioVazio && (
        <Alert>
          <AlertTitle>Inventário vazio</AlertTitle>
          <AlertDescription>
            O servidor confirmou que não há arquivos nem páginas contabilizados para este caso. Isso
            não prova que os autos foram processados.
          </AlertDescription>
        </Alert>
      )}

      {data &&
        !inventarioVazio &&
        (paginasIncompletas > 0 ||
          arquivosSemContabilizar > 0 ||
          paginasSemContabilizar > 0 ||
          arquivosComFalha > 0 ||
          arquivosIlegiveis > 0) && (
          <Alert variant="destructive">
            <AlertTitle>Autos incompletos</AlertTitle>
            <AlertDescription>
              {arquivosComFalha > 0 && <span>{arquivosComFalha} arquivo(s) com falha. </span>}
              {arquivosIlegiveis > 0 && <span>{arquivosIlegiveis} arquivo(s) ilegível(is). </span>}
              {arquivosSemContabilizar > 0 && (
                <span>
                  {arquivosSemContabilizar} de {data.completude.arquivos_total} arquivo(s) ainda não
                  foram contabilizados.{" "}
                </span>
              )}
              {paginasSemContabilizar > 0 && (
                <span>
                  {paginasSemContabilizar} de {data.completude.paginas_total} página(s) ainda não
                  foram contabilizadas.{" "}
                </span>
              )}
              {paginasIncompletas > 0 && (
                <span>
                  Há {paginasIncompletas} página(s) pendente(s), em processamento, com falha ou
                  ilegível(is).
                </span>
              )}
            </AlertDescription>
          </Alert>
        )}

      {data &&
        !inventarioVazio &&
        temEvidencia &&
        arquivosComFalha === 0 &&
        arquivosIlegiveis === 0 &&
        arquivosSemContabilizar === 0 &&
        paginasSemContabilizar === 0 &&
        data.completude.arquivos_contabilizados === data.completude.arquivos_total &&
        data.completude.paginas_contabilizadas === data.completude.paginas_total &&
        paginasIncompletas === 0 && (
          <Alert>
            <AlertTitle>Sem pendências no inventário</AlertTitle>
            <AlertDescription>
              Todas as páginas retornadas estão prontas. Isso não confirma a legibilidade do
              conteúdo.
            </AlertDescription>
          </Alert>
        )}

      {data && !inventarioVazio && !temEvidencia && (
        <Alert>
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Completude não determinada</AlertTitle>
          <AlertDescription>
            A resposta não contém evidência contabilizável. Nenhuma conclusão de autos completos foi
            feita.
          </AlertDescription>
        </Alert>
      )}

      {data && (
        <>
          <div
            className="grid gap-2 text-sm sm:grid-cols-2"
            aria-label="Contadores separados de completude"
          >
            <ContagemCard
              label="Arquivos"
              contabilizados={data.completude.arquivos_contabilizados}
              total={data.completude.arquivos_total}
            />
            <ContagemCard
              label="Páginas"
              contabilizados={data.completude.paginas_contabilizadas}
              total={data.completude.paginas_total}
            />
          </div>

          <div className="min-w-0 rounded-md border bg-card">
            <Table className="min-w-[36rem]">
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[42%]">Arquivo</TableHead>
                  <TableHead>Aceito</TableHead>
                  <TableHead>Enumerado</TableHead>
                  <TableHead>Falhou</TableHead>
                  <TableHead>Ilegível</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.arquivos.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-sm text-muted-foreground"
                    >
                      Nenhum arquivo retornado pelo inventário.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.arquivos.map((arquivo, indice) => (
                    <TableRow key={`${indice}:${arquivo.nome}`}>
                      <TableCell className="font-medium">
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText
                            className="h-4 w-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <span className="truncate" title={arquivo.nome}>
                            {arquivo.nome}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell aria-label={`${arquivo.aceito} aceito`}>
                        {arquivo.aceito}
                      </TableCell>
                      <TableCell aria-label={`${arquivo.enumerado} enumerado`}>
                        {arquivo.enumerado}
                      </TableCell>
                      <TableCell aria-label={`${arquivo.falhou} com falha`}>
                        {arquivo.falhou}
                      </TableCell>
                      <TableCell aria-label={`${arquivo.ilegivel} ilegível`}>
                        {arquivo.ilegivel}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="min-w-0 rounded-md border bg-card">
            <Table className="min-w-[36rem]">
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead>Páginas pendentes</TableHead>
                  <TableHead>Em processamento</TableHead>
                  <TableHead>Prontas</TableHead>
                  <TableHead>Com falha</TableHead>
                  <TableHead>Ilegíveis</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{data.paginas.pendente}</TableCell>
                  <TableCell>{data.paginas.processando}</TableCell>
                  <TableCell>{data.paginas.pronta}</TableCell>
                  <TableCell>{data.paginas.falhou}</TableCell>
                  <TableCell>{data.paginas.ilegivel}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
