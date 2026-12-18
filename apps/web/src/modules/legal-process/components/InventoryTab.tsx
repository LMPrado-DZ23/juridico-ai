import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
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
import { Lock, RefreshCw } from "lucide-react";
import { apiRequest, ApiClientError } from "@/services/api-client";
import { inventarioTemEvidencia } from "./inventory-integrity";

/**
 * Inventário por arquivo e por página.
 *
 * Contrato ESPERADO (docs/BACKEND_PENDENCIAS.md, Bloco 3): contagem por arquivo
 * (aceito, enumerado, falhou, ilegível) e por página (pendente, processando,
 * pronta, falhou, ilegível). O endpoint não é tratado como existente: sem
 * resposta válida, a tela mostra indisponibilidade e não inventa contagem.
 */

const Contagem = z.number().int().nonnegative();

const ArquivoInventarioSchema = z.object({
  nome: z.string().min(1),
  aceito: Contagem.nullable(),
  enumerado: Contagem.nullable(),
  falhou: Contagem.nullable(),
  ilegivel: Contagem.nullable(),
});

const PaginasInventarioSchema = z.object({
  pendente: Contagem,
  processando: Contagem,
  pronta: Contagem,
  falhou: Contagem,
  ilegivel: Contagem,
});

export const InventarioSchema = z.object({
  arquivos: z.array(ArquivoInventarioSchema),
  paginas: PaginasInventarioSchema,
  completude: z
    .object({
      arquivos_contabilizados: Contagem,
      arquivos_total: Contagem,
      paginas_contabilizadas: Contagem,
      paginas_total: Contagem,
    })
    .optional(),
});

type Inventario = z.infer<typeof InventarioSchema>;

async function buscarInventario(processId: string): Promise<Inventario> {
  return apiRequest(`/api/v1/processos/${processId}/inventario`, {
    schema: InventarioSchema,
  });
}

function numero(valor: number | null): string {
  return valor === null ? "não informado" : String(valor);
}

export function InventoryTab({ processId }: { processId: string }) {
  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null);
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["inventario", processId],
    queryFn: () => buscarInventario(processId),
    retry: false,
  });

  const paginas = data?.paginas;
  const incompletas = paginas
    ? paginas.pendente + paginas.processando + paginas.falhou + paginas.ilegivel
    : null;
  const completude = data?.completude;
  const temEvidencia = data ? inventarioTemEvidencia(data) : false;

  return (
    <div className="space-y-4">
      <Alert>
        <Lock className="h-4 w-4" />
        <AlertTitle>Upload aguardando o serviço de ingestão</AlertTitle>
        <AlertDescription className="space-y-2">
          <p>
            O envio seguro exige URL assinada de uso único, multipart retomável, hash calculado pelo
            servidor e versionamento imutável. Nenhum upload é iniciado enquanto esse contrato não
            estiver disponível.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={`arquivo-upload-${processId}`}
              className="cursor-pointer rounded-md border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Selecionar arquivo
            </label>
            <input
              id={`arquivo-upload-${processId}`}
              type="file"
              accept=".pdf,.tif,.tiff,.jpg,.jpeg,.png,.zip"
              className="sr-only"
              onChange={(event) => setArquivoSelecionado(event.target.files?.[0] ?? null)}
            />
            <Button
              type="button"
              variant="outline"
              disabled
              title="API de ingestão ainda não disponível"
            >
              Enviar arquivo
            </Button>
            {arquivoSelecionado ? (
              <span className="text-xs text-muted-foreground">
                {arquivoSelecionado.name} selecionado; envio não iniciado.
              </span>
            ) : null}
          </div>
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">Inventário por arquivo e por página</h2>
          <p className="text-sm text-muted-foreground">
            Contagem devolvida pelo serviço de inventário. Contabilizada não significa legível.
          </p>
        </div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          Atualizar
        </Button>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          Consultando inventário…
        </p>
      )}

      {isError && (
        <Alert>
          <Lock className="h-4 w-4" />
          <AlertTitle>Inventário indisponível</AlertTitle>
          <AlertDescription>
            {error instanceof ApiClientError
              ? error.message
              : error instanceof Error
                ? error.message
                : "Serviço de inventário não acessível."}{" "}
            Nenhuma contagem foi simulada: sem resposta do servidor, a completude dos autos
            permanece desconhecida.
          </AlertDescription>
        </Alert>
      )}

      {data && incompletas !== null && incompletas > 0 && (
        <Alert variant="destructive">
          <AlertTitle>Autos incompletos</AlertTitle>
          <AlertDescription>
            Há {incompletas} página(s) pendente(s), em processamento, com falha ou ilegível(is).
          </AlertDescription>
        </Alert>
      )}

      {completude &&
        temEvidencia &&
        completude.arquivos_contabilizados === completude.arquivos_total &&
        completude.paginas_contabilizadas === completude.paginas_total &&
        incompletas === 0 && (
          <Alert>
            <AlertTitle>Sem pendências no inventário</AlertTitle>
            <AlertDescription>
              Todas as páginas retornadas estão prontas. Isso não confirma legibilidade do conteúdo.
            </AlertDescription>
          </Alert>
        )}

      {data && completude && !temEvidencia && (
        <Alert>
          <Lock className="h-4 w-4" />
          <AlertTitle>Completude não determinada</AlertTitle>
          <AlertDescription>
            A resposta não contém arquivos ou páginas contabilizáveis. O resultado 0/0 não prova que
            os autos foram processados; nenhuma conclusão de completude foi feita.
          </AlertDescription>
        </Alert>
      )}

      {data && !completude && (
        <Alert>
          <Lock className="h-4 w-4" />
          <AlertTitle>Completude não determinada</AlertTitle>
          <AlertDescription>
            O servidor não devolveu os dois contadores de completude. Nenhuma conclusão de autos
            completos foi feita.
          </AlertDescription>
        </Alert>
      )}

      {completude && (
        <div className="grid gap-2 text-sm sm:grid-cols-2" aria-label="Contadores de completude">
          <div className="rounded-lg border bg-card p-3">
            Arquivos: <strong>{completude.arquivos_contabilizados}</strong> de{" "}
            <strong>{completude.arquivos_total}</strong> contabilizados
          </div>
          <div className="rounded-lg border bg-card p-3">
            Páginas: <strong>{completude.paginas_contabilizadas}</strong> de{" "}
            <strong>{completude.paginas_total}</strong> contabilizadas
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Arquivo</TableHead>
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
                  data.arquivos.map((arquivo) => (
                    <TableRow key={arquivo.nome}>
                      <TableCell className="font-medium">{arquivo.nome}</TableCell>
                      <TableCell>{numero(arquivo.aceito)}</TableCell>
                      <TableCell>{numero(arquivo.enumerado)}</TableCell>
                      <TableCell>{numero(arquivo.falhou)}</TableCell>
                      <TableCell>{numero(arquivo.ilegivel)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="rounded-xl border bg-card">
            <Table>
              <TableHeader>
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
                  <TableCell>{paginas?.pendente ?? 0}</TableCell>
                  <TableCell>{paginas?.processando ?? 0}</TableCell>
                  <TableCell>{paginas?.pronta ?? 0}</TableCell>
                  <TableCell>{paginas?.falhou ?? 0}</TableCell>
                  <TableCell>{paginas?.ilegivel ?? 0}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
