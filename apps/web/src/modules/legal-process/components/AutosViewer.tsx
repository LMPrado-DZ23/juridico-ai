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
  pagina: z.number().catch(-1),
  inicio: z.number().catch(-1),
  fim: z.number().catch(-1),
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
  const [erroIndice, setErroIndice] = useState<string | null>(null);
  const [erroPagina, setErroPagina] = useState<string | null>(null);
  const [tentativaIndice, setTentativaIndice] = useState(0);
  const [tentativaPagina, setTentativaPagina] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [aberturas, setAberturas] = useState(0);
  const trechoRef = useRef<HTMLElement>(null);
  const paginaRef = useRef<HTMLParagraphElement>(null);
  const focarPagina = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setIndice(null);
    setPagina(null);
    setReferencia(null);
    setNumero(1);
    setErroIndice(null);
    setErroPagina(null);
    setCarregando(true);
    leitura
      .indice(processId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const parsed = IndiceSchema.safeParse(data);
        if (!parsed.success) throw new Error("Índice inválido");
        setIndice(parsed.data);
        if (parsed.data.totalPaginas === 0) setCarregando(false);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErroIndice(mensagemErro(error));
          setCarregando(false);
        }
      });
    return () => controller.abort();
  }, [processId, leitura, tentativaIndice]);

  useEffect(() => {
    if (!indice || indice.totalPaginas === 0) return;
    const controller = new AbortController();
    setPagina(null);
    setErroPagina(null);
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
          setErroPagina(mensagemErro(error));
          setCarregando(false);
        }
      });
    return () => controller.abort();
  }, [processId, leitura, indice, numero, tentativaPagina]);

  function abrirReferencia(ref: AutosReferencia) {
    if (
      !indice ||
      ref.versao !== indice.versao ||
      !Number.isSafeInteger(ref.pagina) ||
      ref.pagina < 1 ||
      ref.pagina > indice.totalPaginas
    )
      return;
    focarPagina.current = false;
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

  useEffect(() => {
    if (!carregando && focarPagina.current && indice) {
      focarPagina.current = false;
      paginaRef.current?.focus();
    }
  }, [carregando, indice, pagina, erroPagina]);

  const paginaAtual =
    pagina && indice && pagina.pagina === numero && pagina.versao === indice.versao ? pagina : null;
  const anuncios = [
    carregando ? "Carregando autos…" : "",
    destaque && referencia
      ? `Referência ${referencia.id}, página ${referencia.pagina}, trecho localizado.`
      : "",
    paginaAtual?.ocrConfianca != null && paginaAtual.ocrConfianca < 0.8
      ? "Confira o texto desta página com o documento original."
      : "",
    indice?.totalPaginas === 0 ? "Nenhuma página disponível." : "",
    referencia && paginaAtual && !destaque
      ? "O trecho da referência não corresponde ao texto disponível."
      : "",
    indice?.incompletos ? "Autos incompletos. Há conteúdo pendente de revisão." : "",
  ]
    .filter(Boolean)
    .join(" ");

  function navegar(n: number) {
    focarPagina.current = true;
    setReferencia(null);
    setNumero(n);
  }

  function motivoReferencia(ref: AutosReferencia) {
    if (!indice || ref.versao !== indice.versao) return "Referência de outra versão.";
    if (!Number.isSafeInteger(ref.pagina) || ref.pagina < 1 || ref.pagina > indice.totalPaginas)
      return "Página fora do intervalo disponível.";
    return null;
  }

  return (
    <div className="space-y-4">
      <p role="status" className="sr-only">
        {anuncios}
      </p>
      <p role="alert" className="sr-only">
        {erroIndice || erroPagina || ""}
      </p>
      {carregando && <p>Carregando autos…</p>}
      {erroIndice && (
        <div className="space-y-2 rounded-md border p-3">
          <p>{erroIndice}</p>
          <Button type="button" variant="outline" onClick={() => setTentativaIndice((n) => n + 1)}>
            Tentar novamente
          </Button>
        </div>
      )}
      {indice && !erroIndice && (
        <>
          {indice.incompletos && (
            <p className="rounded-md border p-3">
              Autos incompletos. Há conteúdo pendente de processamento ou revisão.
            </p>
          )}
          {indice.totalPaginas === 0 ? (
            <p>Nenhuma página disponível.</p>
          ) : (
            <nav aria-label="Navegação dos autos" className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={carregando || numero <= 1}
                onClick={() => navegar(numero - 1)}
              >
                Anterior
              </Button>
              <span>
                Página {numero} de {indice.totalPaginas}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={carregando || numero >= indice.totalPaginas}
                onClick={() => navegar(numero + 1)}
              >
                Próxima
              </Button>
            </nav>
          )}
          <div aria-busy={carregando} className="space-y-2">
            {indice.totalPaginas > 0 && (
              <p
                ref={paginaRef}
                tabIndex={-1}
                className="font-medium focus:outline-2 focus:outline-offset-2 focus:outline-primary"
              >
                Página atual: {numero} de {indice.totalPaginas}
              </p>
            )}
            {erroPagina && (
              <div className="space-y-2 rounded-md border p-3">
                <p>{erroPagina}</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    focarPagina.current = true;
                    setTentativaPagina((n) => n + 1);
                  }}
                >
                  Tentar novamente
                </Button>
              </div>
            )}
            {pagina && pagina.pagina === numero && pagina.versao === indice.versao && (
              <section
                aria-label={`Texto da página ${pagina.pagina}`}
                aria-busy={carregando}
                className="space-y-2 rounded-md border p-3"
              >
                <p className="text-xs text-muted-foreground">Versão {pagina.versao}</p>
                {pagina.ocrConfianca !== null && pagina.ocrConfianca < 0.8 && (
                  <p>OCR de baixa confiança. Confira o texto com o documento original.</p>
                )}
                {pagina.texto === null ? (
                  <p>Texto desta página ainda indisponível.</p>
                ) : (
                  <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                    {destaque && referencia ? (
                      <>
                        {pagina.texto.slice(0, referencia.inicio)}
                        <mark
                          ref={trechoRef}
                          tabIndex={-1}
                          className="focus:outline-2 focus:outline-offset-2 focus:outline-primary"
                        >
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
                  <p>
                    O trecho da referência não corresponde ao texto disponível. Confira a fonte.
                  </p>
                )}
              </section>
            )}
          </div>
          <section aria-label="Referências" className="space-y-2">
            <h2 className="text-sm font-semibold">Referências</h2>
            {indice.referencias.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nenhuma referência disponível.</p>
            ) : (
              <ul className="space-y-1">
                {indice.referencias.map((ref) => {
                  const motivo = motivoReferencia(ref);
                  return (
                    <li key={ref.id}>
                      {motivo ? (
                        <p>
                          Página {ref.pagina} · {ref.id} — {motivo}
                        </p>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => abrirReferencia(ref)}
                        >
                          Página {ref.pagina} · {ref.id}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

type AutosViewerProps = { processId: string } & (
  { leitura?: undefined; escopoLeitura?: never } | { leitura: AutosLeitura; escopoLeitura: string }
);

// O escopo deve ser não secreto e estável durante a mesma autorização.
export function AutosViewer({ processId, leitura, escopoLeitura }: AutosViewerProps) {
  // Descarta o leitor ao trocar processo ou transporte, antes de renderizar dados anteriores.
  const [escopo, setEscopo] = useState({ processId, leitura, escopoLeitura, revisao: 0 });
  if (
    escopo.processId !== processId ||
    escopo.leitura !== leitura ||
    escopo.escopoLeitura !== escopoLeitura
  ) {
    setEscopo({ processId, leitura, escopoLeitura, revisao: escopo.revisao + 1 });
  }
  return (
    <Card className="shadow-sm" data-process-id={processId}>
      <CardHeader className="border-b bg-muted/20 pb-3">
        <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Autos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {leitura && escopoLeitura?.trim() ? (
          <Leitor key={escopo.revisao} processId={processId} leitura={leitura} />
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
