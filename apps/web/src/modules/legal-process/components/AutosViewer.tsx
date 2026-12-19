import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

/**
 * Tipos do contrato futuro GET /processos/{id}/autos/{versao}/paginas/{n}.
 * O visualizador não instancia listas locais enquanto o contrato não estiver disponível.
 */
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

const MENSAGEM_CONTRATO_INDISPONIVEL =
  "O contrato FastAPI tenant-scoped para carregamento sob demanda ainda não está disponível. Nenhuma página ou referência foi carregada.";

export function AutosViewer({ processId }: { processId: string }) {
  return (
    <Card className="shadow-sm" data-process-id={processId}>
      <CardHeader className="border-b bg-muted/20 pb-3">
        <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Autos
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="rounded-lg border border-dashed p-6" role="status" aria-live="polite">
          <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" aria-hidden="true" />
          <h3 className="text-center text-sm font-medium">Visualizador de autos indisponível</h3>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {MENSAGEM_CONTRATO_INDISPONIVEL}
          </p>
        </div>

        <div className="border-t pt-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Referências
          </h3>
          <p className="text-xs text-muted-foreground">
            Referências com versão, página e offsets somente serão exibidas após a disponibilização
            do validador de citações tenant-scoped.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
