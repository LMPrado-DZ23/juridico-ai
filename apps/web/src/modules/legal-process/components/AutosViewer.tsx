import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

// Contrato pendente de backend: GET /processos/{id}/autos/{versao}/paginas/{n}.
// Enquanto esse serviço não existir, nenhuma página é buscada nem inventada.
// Estas listas são a única fonte do visualizador e devem ser trocadas pelo serviço real.
export type AutosPagina = {
  versao: string;
  pagina: number;
  texto: string | null;
  ocrConfianca: number | null;
};

export type AutosReferencia = {
  id: string;
  versao: string;
  pagina: number;
  inicio: number;
  fim: number;
  trecho: string;
};

const AUTOS_PAGINAS: AutosPagina[] = [];
const AUTOS_REFERENCIAS: AutosReferencia[] = [];
const LIMITE_CONFIANCA_OCR = 0.8;

// A URL guarda apenas identificadores (versão, página e offsets).
// Nenhum conteúdo dos autos ou dado sigiloso é escrito na URL.
function sincronizarUrl(next: Record<string, string | undefined>) {
  const params = new URLSearchParams(window.location.search);
  Object.entries(next).forEach(([chave, valor]) => {
    if (!valor) params.delete(chave);
    else params.set(chave, valor);
  });
  const query = params.toString();
  window.history.replaceState(null, '', query ? `${window.location.pathname}?${query}` : window.location.pathname);
}

export function AutosViewer({ processId }: { processId: string }) {
  const parametros = new URLSearchParams(window.location.search);
  const [versao, setVersao] = useState<string | undefined>(parametros.get('versao') ?? undefined);
  const [pagina, setPagina] = useState<number>(Number(parametros.get('pagina') ?? 1) || 1);
  const [destaque, setDestaque] = useState<{ inicio: number; fim: number } | null>(
    parametros.get('inicio')
      ? { inicio: Number(parametros.get('inicio')), fim: Number(parametros.get('fim') ?? parametros.get('inicio')) }
      : null,
  );
  const [zoom, setZoom] = useState(100);

  const totalPaginas = AUTOS_PAGINAS.length;
  const paginaAtual = AUTOS_PAGINAS.find((p) => p.pagina === pagina && (!versao || p.versao === versao)) ?? null;
  const baixaConfianca =
    !!paginaAtual && paginaAtual.ocrConfianca !== null && paginaAtual.ocrConfianca < LIMITE_CONFIANCA_OCR;

  const irParaPagina = (nova: number) => {
    setPagina(nova);
    sincronizarUrl({ pagina: String(nova), versao });
  };

  // Clique em referência: abre a versão e a página corretas e marca o trecho pelos offsets.
  const abrirReferencia = (ref: AutosReferencia) => {
    setVersao(ref.versao);
    setPagina(ref.pagina);
    setDestaque({ inicio: ref.inicio, fim: ref.fim });
    sincronizarUrl({
      versao: ref.versao,
      pagina: String(ref.pagina),
      inicio: String(ref.inicio),
      fim: String(ref.fim),
    });
  };

  const renderizarTexto = (texto: string) => {
    if (!destaque) return texto;
    const inicio = Math.max(0, Math.min(destaque.inicio, texto.length));
    const fim = Math.max(inicio, Math.min(destaque.fim, texto.length));
    return (
      <>
        {texto.slice(0, inicio)}
        <mark className="bg-yellow-200 px-0.5 text-foreground">{texto.slice(inicio, fim)}</mark>
        {texto.slice(fim)}
      </>
    );
  };

  return (
    <Card className="shadow-sm" data-process-id={processId}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b bg-muted/20 pb-3">
        <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Autos</CardTitle>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setZoom((z) => Math.max(50, z - 10))}
            aria-label="Reduzir zoom"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </Button>
          <span className="min-w-[3rem] text-center text-xs text-muted-foreground" aria-live="polite">
            {zoom}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setZoom((z) => Math.min(200, z + 10))}
            aria-label="Aumentar zoom"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        {totalPaginas === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center">
            <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">Nenhuma página de autos disponível.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              O armazenamento de páginas sob demanda ainda não existe no backend. Nenhuma página é exibida até que o
              serviço de autos seja publicado.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2" role="list" aria-label="Miniaturas das páginas">
              {AUTOS_PAGINAS.map((p) => (
                <button
                  key={`${p.versao}-${p.pagina}`}
                  type="button"
                  onClick={() => irParaPagina(p.pagina)}
                  aria-current={p.pagina === pagina ? 'true' : undefined}
                  aria-label={`Abrir página ${p.pagina} da versão ${p.versao}`}
                  className={cn(
                    'h-14 w-10 rounded border text-xs',
                    p.pagina === pagina ? 'border-primary bg-primary/10 font-semibold' : 'border-border bg-background',
                  )}
                >
                  {p.pagina}
                </button>
              ))}
            </div>

            {baixaConfianca && (
              <div
                className="flex items-start gap-2 rounded-md border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600" aria-hidden="true" />
                <div>
                  <p className="font-medium">Baixa confiança de OCR nesta página.</p>
                  <p className="text-muted-foreground">
                    Confiança registrada: {paginaAtual?.ocrConfianca}. Revise o texto antes de usar como prova.
                  </p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Revisar página
                  </Button>
                </div>
              </div>
            )}

            <div
              className="max-h-[60vh] overflow-auto rounded-md border bg-background p-4 leading-relaxed"
              style={{ fontSize: `${zoom}%` }}
              aria-label={`Página ${pagina} dos autos`}
            >
              {paginaAtual?.texto ? renderizarTexto(paginaAtual.texto) : 'Texto desta página não disponível.'}
            </div>

            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => irParaPagina(Math.max(1, pagina - 1))} disabled={pagina <= 1}>
                <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" /> Anterior
              </Button>
              <span className="text-xs text-muted-foreground">
                Página {pagina} de {totalPaginas}
                {versao ? ` · versão ${versao}` : ''}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => irParaPagina(Math.min(totalPaginas, pagina + 1))}
                disabled={pagina >= totalPaginas}
              >
                Próxima <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </>
        )}

        <div className="border-t pt-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Referências</h3>
          {AUTOS_REFERENCIAS.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Nenhuma referência registrada. As referências com versão, página e offsets vêm do validador de citações,
              que ainda não existe no backend.
            </p>
          ) : (
            <ul className="space-y-2">
              {AUTOS_REFERENCIAS.map((ref) => (
                <li key={ref.id}>
                  <button
                    type="button"
                    onClick={() => abrirReferencia(ref)}
                    className="w-full rounded border p-2 text-left text-xs hover:bg-muted"
                  >
                    <span className="font-medium">
                      Versão {ref.versao} · p. {ref.pagina}
                    </span>
                    <span className="block text-muted-foreground">{ref.trecho}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
