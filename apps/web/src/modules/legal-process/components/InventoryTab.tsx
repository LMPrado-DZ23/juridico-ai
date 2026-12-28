import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ApiClientError, apiRequest } from "@/services/api-client";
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
  .superRefine((inventario, contexto) => {
    const { completude, paginas, arquivos } = inventario;
    const paginasInformadas =
      paginas.pendente + paginas.processando + paginas.pronta + paginas.falhou + paginas.ilegivel;
    const arquivosInvalidos = arquivos.some(
      (arquivo) => arquivo.aceito + arquivo.enumerado + arquivo.falhou + arquivo.ilegivel !== 1,
    );
    const arquivosComFalha = arquivos.reduce(
      (soma, arquivo) => soma + arquivo.falhou + arquivo.ilegivel,
      0,
    );
    const arquivosEnumerados = arquivos.reduce((soma, arquivo) => soma + arquivo.enumerado, 0);
    if (
      arquivosInvalidos ||
      completude.arquivos_contabilizados < arquivosComFalha ||
      completude.arquivos_contabilizados > arquivosComFalha + arquivosEnumerados ||
      completude.arquivos_contabilizados > completude.arquivos_total ||
      completude.paginas_contabilizadas > completude.paginas_total ||
      arquivos.length !== completude.arquivos_total ||
      paginasInformadas !== completude.paginas_total ||
      paginas.pronta + paginas.falhou + paginas.ilegivel !== completude.paginas_contabilizadas
    ) {
      contexto.addIssue({ code: "custom", message: "Contagens de inventário inconsistentes." });
    }
  });

type Inventario = z.infer<typeof InventarioSchema>;

async function buscarInventario(processId: string): Promise<Inventario> {
  return apiRequest(`/api/v1/casos/${processId}/inventario`, {
    schema: InventarioSchema,
  });
}

function mensagemDoErro(error: unknown): { titulo: string; descricao: string } {
  if (error instanceof ApiClientError) {
    switch (error.kind) {
      case "unauthorized":
      case "expired":
        return {
          titulo: "Sessão expirada",
          descricao: "Entre novamente para consultar o inventário deste caso.",
        };
      case "not_found":
        return {
          titulo: "Caso não encontrado",
          descricao: "O caso não está disponível para esta sessão.",
        };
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
        return {
          titulo: "Não foi possível consultar o inventário",
          descricao: "Tente novamente. Se o problema continuar, procure o suporte.",
        };
    }
  }

  return {
    titulo: "Não foi possível consultar o inventário",
    descricao: "O serviço não retornou uma resposta válida. Tente novamente.",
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
        {percentual === null ? "Nenhum item no total informado." : "contabilizado pelo servidor"}
      </span>
    </div>
  );
}

export function InventoryTab({ processId }: { processId: string }) {
  const {
    data: resposta,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["inventario", processId],
    queryFn: () => buscarInventario(processId),
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  // Uma consulta recusada invalida os dados anteriores. Durante a atualização,
  // a última resposta válida permanece visível até o resultado da consulta.
  const data = isError ? undefined : resposta;
  const erro = isError ? mensagemDoErro(error) : null;
  const temEvidencia = data ? inventarioTemEvidencia(data) : false;
  const paginasIncompletas = data
    ? data.paginas.pendente + data.paginas.processando + data.paginas.falhou + data.paginas.ilegivel
    : 0;
  const arquivosComProblema = data
    ? data.arquivos.reduce((total, arquivo) => total + arquivo.falhou + arquivo.ilegivel, 0)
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
          disabled={isFetching}
          aria-label="Atualizar inventário"
        >
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          {isFetching ? "Atualizando…" : "Atualizar"}
        </Button>
      </div>

      <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
        {isLoading ? "Consultando inventário…" : isFetching ? "Atualizando inventário…" : ""}
      </p>

      {erro && (
        <Alert role="alert">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>{erro.titulo}</AlertTitle>
          <AlertDescription>
            {erro.descricao} Nenhuma contagem fictícia foi exibida.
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
          arquivosComProblema > 0 ||
          arquivosSemContabilizar > 0 ||
          paginasSemContabilizar > 0) && (
          <Alert variant="destructive">
            <AlertTitle>Autos incompletos</AlertTitle>
            <AlertDescription>
              {arquivosComProblema > 0 && (
                <span>{arquivosComProblema} arquivo(s) com falha ou ilegíveis. </span>
              )}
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
        arquivosSemContabilizar === 0 &&
        paginasSemContabilizar === 0 &&
        arquivosComProblema === 0 &&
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

          <section className="space-y-2">
            <h3 id="inventario-arquivos-titulo" className="font-semibold">
              O que chegou
            </h3>
            <div
              className="overflow-x-auto rounded-md border bg-card focus-visible:outline-2 focus-visible:outline-primary"
              tabIndex={0}
              role="region"
              aria-labelledby="inventario-arquivos-titulo"
            >
              <table
                className="w-full caption-bottom text-sm"
                aria-labelledby="inventario-arquivos-titulo"
              >
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead scope="col" className="w-[42%]">
                      Arquivo
                    </TableHead>
                    <TableHead scope="col">Aceito</TableHead>
                    <TableHead scope="col">Enumerado</TableHead>
                    <TableHead scope="col">Falhou</TableHead>
                    <TableHead scope="col">Ilegível</TableHead>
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
                      <TableRow key={`${arquivo.nome}-${indice}`}>
                        <TableHead scope="row" className="h-auto p-2 font-medium">
                          <div className="flex min-w-0 items-center gap-2">
                            <FileText
                              className="h-4 w-4 shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <span className="truncate" title={arquivo.nome}>
                              {arquivo.nome}
                            </span>
                          </div>
                        </TableHead>
                        <TableCell>{arquivo.aceito}</TableCell>
                        <TableCell>{arquivo.enumerado}</TableCell>
                        <TableCell>{arquivo.falhou}</TableCell>
                        <TableCell>{arquivo.ilegivel}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </table>
            </div>
          </section>
          <section className="space-y-2">
            <h3 id="inventario-paginas-titulo" className="font-semibold">
              Situação das páginas
            </h3>
            <div
              className="overflow-x-auto rounded-md border bg-card focus-visible:outline-2 focus-visible:outline-primary"
              tabIndex={0}
              role="region"
              aria-labelledby="inventario-paginas-titulo"
            >
              <table
                className="w-full caption-bottom text-sm"
                aria-labelledby="inventario-paginas-titulo"
              >
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead scope="col">Páginas pendentes</TableHead>
                    <TableHead scope="col">Em processamento</TableHead>
                    <TableHead scope="col">Prontas</TableHead>
                    <TableHead scope="col">Com falha</TableHead>
                    <TableHead scope="col">Ilegíveis</TableHead>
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
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
