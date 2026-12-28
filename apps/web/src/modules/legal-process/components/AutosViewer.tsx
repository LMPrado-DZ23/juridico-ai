import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiClientError } from "@/services/api-client";

/** Contrato de leitura. O consumidor fornece transporte autenticado e autorizado. */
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

export type AutosIndice = {
  versao: string;
  totalPaginas: number;
  referencias: AutosReferencia[];
  incompletos: boolean;
};

export type AutosLeitura = {
  indice: (processId: string, signal: AbortSignal) => Promise<AutosIndice>;
  pagina: (
    processId: string,
    versao: string,
    pagina: number,
    signal: AbortSignal,
  ) => Promise<AutosPagina>;
};

const ReferenciaSchema = z.object({
  id: z.string().min(1),
  versao: z.string().min(1),
  pagina: z.number().int().positive(),
  inicio: z.number().int().nonnegative(),
  fim: z.number().int().positive(),
  trecho: z.string(),
});
const IndiceSchema = z.object({
  versao: z.string().min(1),
  totalPaginas: z.number().int().nonnegative().safe(),
  referencias: z.array(ReferenciaSchema),
  incompletos: z.boolean(),
});
const PaginaSchema = z.object({
  versao: z.string().min(1),
  pagina: z.number().int().positive().safe(),
  texto: z.string().nullable(),
  ocrConfianca: z.number().min(0).max(1).nullable(),
});
const INDISPONIVEL =
  "O contrato de leitura autorizado ainda não está disponível. Nenhuma página ou referência foi carregada.";

function mensagemErro(error: unknown) {
  if (error instanceof ApiClientError) {
    if (error.kind === "forbidden") return "Você não tem permissão para consultar estes autos.";
    if (error.kind === "unauthorized" || error.kind === "expired")
      return "Sua sessão expirou. Entre novamente para consultar os autos.";
    if (error.kind === "offline") return "Sem conexão. Verifique a rede e tente novamente.";
    if (error.kind === "not_found") return "A página ou versão solicitada não foi encontrada.";
  }
  return "Não foi possível carregar os autos. Tente novamente.";
}

function Leitor({ processId, leitura }: { processId: string; leitura: AutosLeitura }) {
  const [indice, setIndice] = useState<AutosIndice | null>(null);
  const [pagina, setPagina] = useState<AutosPagina | null>(null);
  const [numero, setNumero] = useState(1);
  const [referencia, setReferencia] = useState<AutosReferencia | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [aberturas, setAberturas] = useState(0);
  const trechoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIndice(null);
    setPagina(null);
    setReferencia(null);
    setNumero(1);
    setErro(null);
    setCarregando(true);
    leitura
      .indice(processId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!IndiceSchema.safeParse(data).success) throw new Error("Índice inválido");
        setIndice(data);
        if (data.totalPaginas === 0) setCarregando(false);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErro(mensagemErro(error));
          setCarregando(false);
        }
      });
    return () => controller.abort();
  }, [processId, leitura, tentativa]);

  useEffect(() => {
    if (!indice || indice.totalPaginas === 0) return;
    const controller = new AbortController();
    setPagina(null);
    setErro(null);
    setCarregando(true);
    leitura
      .pagina(processId, indice.versao, numero, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (
          !PaginaSchema.safeParse(data).success ||
          data.versao !== indice.versao ||
          data.pagina !== numero
        )
          throw new Error("Página fora da versão solicitada");
        setPagina(data);
        setCarregando(false);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErro(mensagemErro(error));
          setCarregando(false);
        }
      });
    return () => controller.abort();
  }, [processId, leitura, indice, numero]);

  function abrirReferencia(ref: AutosReferencia) {
    if (
      !indice ||
      ref.versao !== indice.versao ||
      !Number.isSafeInteger(ref.pagina) ||
      ref.pagina < 1 ||
      ref.pagina > indice.totalPaginas
    )
      return;
    setReferencia(ref);
    setAberturas((n) => n + 1);
    setNumero(ref.pagina);
  }

  const destaque =
    pagina &&
    referencia &&
    pagina.texto !== null &&
    pagina.versao === referencia.versao &&
    pagina.pagina === referencia.pagina &&
    Number.isSafeInteger(referencia.inicio) &&
    Number.isSafeInteger(referencia.fim) &&
    referencia.inicio >= 0 &&
    referencia.fim > referencia.inicio &&
    referencia.fim <= pagina.texto.length &&
    pagina.texto.slice(referencia.inicio, referencia.fim) === referencia.trecho;

  useEffect(() => {
    if (destaque && referencia && aberturas > 0) trechoRef.current?.focus();
  }, [destaque, referencia, aberturas]);

  function navegar(n: number) {
    setReferencia(null);
    setNumero(n);
  }

  return (
    <div className="space-y-4">
      <p role="status" className="sr-only">
        {destaque && referencia
          ? `Referência ${referencia.id}, página ${referencia.pagina}, trecho localizado.`
          : ""}
      </p>
      {carregando && <p role="status">Carregando autos…</p>}
      {erro && (
        <div role="alert" className="space-y-2 rounded-md border p-3">
          <p>{erro}</p>
          <Button variant="outline" onClick={() => setTentativa((n) => n + 1)}>
            Tentar novamente
          </Button>
        </div>
      )}
      {indice && !erro && (
        <>
          {indice.incompletos && (
            <p role="status" className="rounded-md border p-3">
              Autos incompletos. Há conteúdo pendente de processamento ou revisão.
            </p>
          )}
          {indice.totalPaginas === 0 ? (
            <p role="status">Nenhuma página disponível.</p>
          ) : (
            <nav aria-label="Navegação dos autos" className="flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={numero <= 1} onClick={() => navegar(numero - 1)}>
                Anterior
              </Button>
              <span aria-live="polite">
                Página {numero} de {indice.totalPaginas}
              </span>
              <Button
                variant="outline"
                disabled={numero >= indice.totalPaginas}
                onClick={() => navegar(numero + 1)}
              >
                Próxima
              </Button>
            </nav>
          )}
          {pagina && pagina.pagina === numero && pagina.versao === indice.versao && (
            <section
              aria-label={`Texto da página ${pagina.pagina}`}
              className="space-y-2 rounded-md border p-3"
            >
              <p className="text-xs text-muted-foreground">Versão {pagina.versao}</p>
              {pagina.ocrConfianca !== null && pagina.ocrConfianca < 0.8 && (
                <p role="status">
                  OCR de baixa confiança. Confira o texto com o documento original.
                </p>
              )}
              {pagina.texto === null ? (
                <p>Texto desta página ainda indisponível.</p>
              ) : (
                <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {destaque && referencia ? (
                    <>
                      {pagina.texto.slice(0, referencia.inicio)}
                      <mark ref={trechoRef} tabIndex={-1}>
                        {referencia.trecho}
                      </mark>
                      {pagina.texto.slice(referencia.fim)}
                    </>
                  ) : (
                    pagina.texto
                  )}
                </div>
              )}
              {referencia && !destaque && (
                <p role="status">
                  O trecho da referência não corresponde ao texto disponível. Confira a fonte.
                </p>
              )}
            </section>
          )}
          <section aria-label="Referências" className="space-y-2">
            <h2 className="text-sm font-semibold">Referências</h2>
            {indice.referencias.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nenhuma referência disponível.</p>
            ) : (
              <ul className="space-y-1">
                {indice.referencias.map((ref) => (
                  <li key={ref.id}>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        ref.versao !== indice.versao ||
                        ref.pagina < 1 ||
                        ref.pagina > indice.totalPaginas ||
                        !Number.isSafeInteger(ref.pagina)
                      }
                      onClick={() => abrirReferencia(ref)}
                    >
                      Página {ref.pagina} · {ref.id}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export function AutosViewer({ processId, leitura }: { processId: string; leitura?: AutosLeitura }) {
  return (
    <Card className="shadow-sm" data-process-id={processId}>
      <CardHeader className="border-b bg-muted/20 pb-3">
        <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Autos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {leitura ? (
          <Leitor key={processId} processId={processId} leitura={leitura} />
        ) : (
          <>
            <div className="rounded-lg border border-dashed p-6" role="status" aria-live="polite">
              <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-center text-sm font-medium">
                Visualizador de autos indisponível
              </h2>
              <p className="mt-2 text-center text-xs text-muted-foreground">{INDISPONIVEL}</p>
            </div>
            <div className="border-t pt-3">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Referências
              </h2>
              <p className="text-xs text-muted-foreground">
                Referências com versão e página serão exibidas quando a leitura autorizada estiver
                disponível.
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
