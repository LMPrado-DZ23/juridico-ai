import { AlertTriangle, Scan, ShieldOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface OCRWidgetProps {
  documentId?: string;
}

export function OCRWidget({ documentId: _documentId }: OCRWidgetProps) {
  return (
    <div className="space-y-6" aria-labelledby="ocr-unavailable-title">
      <Card className="border-amber-300/60 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-950/30">
        <CardHeader>
          <CardTitle id="ocr-unavailable-title" className="flex items-center gap-2 text-lg">
            <ShieldOff className="size-5 text-amber-700" aria-hidden="true" />
            OCR indisponível
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-amber-950 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            O serviço de processamento ainda não possui contrato operacional autorizado neste
            ambiente.
          </p>
          <p className="text-amber-900/80 dark:text-amber-100/80">
            Nenhuma extração, confiança, sugestão, validação, cadastro ou processamento é
            consultado ou simulado. A funcionalidade será liberada somente após a integração
            tenant-scoped ser homologada.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
          <Scan className="size-10 text-muted-foreground/40" aria-hidden="true" />
          <p className="font-medium">
            As extrações aparecerão quando o serviço estiver disponível.
          </p>
          <p className="max-w-xl text-sm text-muted-foreground">
            Não há dados para exibir enquanto o servidor não fornecer um contrato de leitura,
            processamento e validação.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
